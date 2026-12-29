import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Otp from "@/models/Otp";
import { createSessionToken, getSessionCookieOptions } from "@/lib/session";
import { checkRateLimit, getClientIp, isValidIndianPhone } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(`verify-otp:${ip}`, 20, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: "Too many verification attempts. Please wait a moment." },
        { status: 429 }
      );
    }

    await connectDB();
    const body = await request.json();
    const { mobile, otp, name, email, userType, businessName, gstNumber, isDirectRegistration } = body;

    if (!mobile || !isValidIndianPhone(mobile)) {
      return NextResponse.json(
        { error: "A valid 10-digit Indian mobile number is required." },
        { status: 400 }
      );
    }

    const cleanMobile = String(mobile).replace(/\D/g, "").slice(-10);
    const enteredOtp = otp ? String(otp).trim() : "";

    // Check if user is an Admin
    let user = await User.findOne({
      $or: [
        { mobile: cleanMobile },
        { mobile: `+91${cleanMobile}` },
        { mobile: `91${cleanMobile}` },
      ],
    });

    const isSuperAdmin =
      cleanMobile === "8737029643" ||
      user?.userType === "Admin" ||
      user?.role === "Super Admin" ||
      user?.role === "Admin";

    // ── Direct Registration Security Guard ──
    if (isDirectRegistration) {
      // Direct registration can NEVER be used for Admin roles or Super Admin accounts
      if (isSuperAdmin || userType === "Admin" || userType === "Employee") {
        return NextResponse.json(
          { error: "Administrative accounts require strict OTP verification." },
          { status: 403 }
        );
      }

      // Prevent takeover of ANY existing Customer, Business, or Admin account without OTP
      if (user) {
        return NextResponse.json(
          { error: "An account with this mobile number already exists. Please sign in using OTP verification." },
          { status: 409 }
        );
      }
    } else {
      // ── Standard OTP Verification ──
      if (!enteredOtp) {
        return NextResponse.json({ error: "OTP is required." }, { status: 400 });
      }

      const activeOtpDoc = await Otp.findOne({
        mobile: cleanMobile,
        expiresAt: { $gt: new Date() },
      });

      if (activeOtpDoc && (activeOtpDoc.attempts || 0) >= 5) {
        await Otp.deleteMany({ mobile: cleanMobile });
        return NextResponse.json(
          { error: "Too many failed OTP attempts. Please request a new OTP." },
          { status: 429 }
        );
      }

      let isValidOtp = false;

      // 1. Check in MongoDB Otp collection
      if (activeOtpDoc && activeOtpDoc.otp === enteredOtp) {
        isValidOtp = true;
        // Clean up verified OTP
        await Otp.deleteMany({ mobile: cleanMobile });
      } else {
        // 2. Fallback to MSG91 OTP verify API
        const authKey = process.env.MSG91_AUTH_KEY;
        const baseUrl = process.env.MSG91_BASE_URL || "https://control.msg91.com/api/v5";
        if (authKey) {
          try {
            const verifyUrl = `${baseUrl}/otp/verify?otp=${encodeURIComponent(enteredOtp)}&mobile=91${cleanMobile}`;
            const verifyRes = await fetch(verifyUrl, {
              method: "GET",
              headers: { authkey: authKey },
            });
            const verifyData = await verifyRes.json();
            if (
              verifyData &&
              (verifyData.type === "success" ||
                verifyData.message === "OTP verified success" ||
                verifyData.message === "OTP verified success.")
            ) {
              isValidOtp = true;
              await Otp.deleteMany({ mobile: cleanMobile });
            }
          } catch (vErr) {
            console.error("MSG91 OTP verify error:", vErr);
          }
        }
      }

      if (!isValidOtp) {
        if (activeOtpDoc) {
          const nextAttempts = (activeOtpDoc.attempts || 0) + 1;
          if (nextAttempts >= 5) {
            await Otp.deleteMany({ mobile: cleanMobile });
          } else {
            await Otp.updateOne({ _id: activeOtpDoc._id }, { $inc: { attempts: 1 } });
          }
        }
        return NextResponse.json(
          { error: "Invalid or expired OTP. Please enter the correct code." },
          { status: 400 }
        );
      }
    }

    if (!user) {
      const type = isSuperAdmin ? "Admin" : (userType === "Business" ? "Business" : "Customer");
      const userCode = isSuperAdmin ? "RN-ADM-001" : `RN-${type.substring(0, 4).toUpperCase()}-${Date.now().toString().slice(-4)}`;

      user = await User.create({
        mobile: cleanMobile,
        name: isSuperAdmin ? "Super Admin (Aditya)" : (name || `Customer ${cleanMobile.slice(-4)}`),
        email: email || (isSuperAdmin ? "admin.aditya@rnvalves.com" : ""),
        userCode,
        userType: type,
        role: isSuperAdmin ? "Super Admin" : "Customer",
        profession: isSuperAdmin ? "Super Admin" : (type === "Business" ? "Dealer" : "Consumer"),
        businessName: businessName || "",
        gstNumber: gstNumber || "",
        approvalStatus: "Approved",
        status: "Active",
      });
    } else if (isSuperAdmin) {
      user.userType = "Admin";
      if (!user.role || user.role === "Customer") {
        user.role = "Super Admin";
      }
      user.approvalStatus = "Approved";
      await user.save();
    }

    // Issue Cryptographically Signed Session Token & Cookie
    const userRole = isSuperAdmin ? (user.role || "Super Admin") : (user.role || "Customer");
    const sessionToken = await createSessionToken({
      id: user._id.toString(),
      mobile: user.mobile,
      name: user.name || "",
      email: user.email || "",
      role: userRole,
      userType: isSuperAdmin ? "Admin" : (user.userType || "Customer"),
      userCode: user.userCode,
    });

    const response = NextResponse.json({
      success: true,
      message: "Mobile verified successfully!",
      token: sessionToken,
      user: {
        _id: user._id,
        mobile: user.mobile,
        name: user.name,
        email: user.email,
        userCode: user.userCode,
        userType: isSuperAdmin ? "Admin" : user.userType,
        role: userRole,
        profession: user.profession,
        gstNumber: user.gstNumber,
        businessName: user.businessName,
        approvalStatus: user.approvalStatus,
      },
    });

    const forwardedProto = request.headers.get("x-forwarded-proto");
    const isSecure = forwardedProto === "https" || request.url.startsWith("https://");
    const maxAge = isSuperAdmin ? 7 * 24 * 60 * 60 : 30 * 24 * 60 * 60;
    const cookieOpts = getSessionCookieOptions(maxAge, isSecure);
    response.cookies.set(cookieOpts.name, sessionToken, cookieOpts);

    return response;
  } catch (error: any) {
    console.error("POST /api/auth/verify-otp error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to verify OTP" },
      { status: 500 }
    );
  }
}
