import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { getSessionFromRequest, sanitizeObject } from "@/lib/security";

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
    }

    await connectDB();
    const cleanPhone = String(session.mobile || "").replace(/\D/g, "").slice(-10);

    const user: any = await User.findOne({
      $or: [
        { _id: session.id },
        { mobile: cleanPhone },
        { mobile: `+91${cleanPhone}` },
        { mobile: `91${cleanPhone}` },
      ],
    }).lean();

    if (!user) {
      return NextResponse.json({ error: "User profile not found." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name || "",
        email: user.email || "",
        mobile: user.mobile || cleanPhone,
        userCode: user.userCode || "",
        userType: user.userType || "Customer",
        role: user.role || "Customer",
        profession: user.profession || "Consumer",
        gstNumber: user.gstNumber || "",
        businessName: user.businessName || "",
        address: user.address || "",
        city: user.city || "",
        state: user.state || "",
        zipcode: user.zipcode || "",
        addresses: Array.isArray(user.addresses) ? user.addresses : [],
        approvalStatus: user.approvalStatus || "Approved",
        status: user.status || "Active",
      },
    });
  } catch (error: any) {
    console.error("GET /api/user/profile error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch profile." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
    }

    await connectDB();
    const body = sanitizeObject(await request.json());
    const cleanPhone = String(session.mobile || "").replace(/\D/g, "").slice(-10);

    const updateFields: any = {};
    if (typeof body.name === "string") updateFields.name = body.name.trim().slice(0, 120);
    if (typeof body.email === "string") updateFields.email = body.email.trim().toLowerCase().slice(0, 160);
    if (typeof body.gstNumber === "string") updateFields.gstNumber = body.gstNumber.trim().toUpperCase().slice(0, 20);
    if (typeof body.businessName === "string") updateFields.businessName = body.businessName.trim().slice(0, 160);
    if (typeof body.profession === "string") updateFields.profession = body.profession.trim().slice(0, 80);
    if (typeof body.address === "string") updateFields.address = body.address.trim().slice(0, 400);
    if (typeof body.city === "string") updateFields.city = body.city.trim().slice(0, 80);
    if (typeof body.state === "string") updateFields.state = body.state.trim().slice(0, 80);
    if (typeof body.zipcode === "string") updateFields.zipcode = body.zipcode.trim().slice(0, 12);
    if (Array.isArray(body.addresses)) {
      updateFields.addresses = body.addresses.slice(0, 15).map((addr: any) => ({
        id: String(addr?.id || "").slice(0, 64),
        label: String(addr?.label || "Home").slice(0, 40),
        name: String(addr?.name || "").slice(0, 120),
        phone: String(addr?.phone || "").slice(0, 20),
        email: String(addr?.email || "").slice(0, 160),
        street: String(addr?.street || addr?.address || "").slice(0, 300),
        city: String(addr?.city || "").slice(0, 80),
        state: String(addr?.state || "").slice(0, 80),
        pinCode: String(addr?.pinCode || addr?.zipcode || "").slice(0, 12),
        isDefault: Boolean(addr?.isDefault),
      }));
    }

    // Only upgrade a standard Customer with a syntactically valid 15-char GSTIN (never downgrade Admin/Employee)
    const isPrivilegedSession = session.userType === "Admin" || session.userType === "Employee";
    if (!isPrivilegedSession && updateFields.gstNumber && GSTIN_REGEX.test(updateFields.gstNumber)) {
      updateFields.userType = "Business";
      updateFields.profession = updateFields.profession || "Dealer/Retailer";
    }

    const updatedUser: any = await User.findOneAndUpdate(
      {
        $or: [
          { _id: session.id },
          { mobile: cleanPhone },
          { mobile: `+91${cleanPhone}` },
          { mobile: `91${cleanPhone}` },
        ],
      },
      { $set: updateFields },
      { new: true }
    ).lean();

    if (!updatedUser) {
      return NextResponse.json({ error: "User not found to update." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully!",
      user: {
        _id: updatedUser._id,
        name: updatedUser.name || "",
        email: updatedUser.email || "",
        mobile: updatedUser.mobile || cleanPhone,
        userCode: updatedUser.userCode || "",
        userType: updatedUser.userType || "Customer",
        role: updatedUser.role || "Customer",
        profession: updatedUser.profession || "Consumer",
        gstNumber: updatedUser.gstNumber || "",
        businessName: updatedUser.businessName || "",
        address: updatedUser.address || "",
        city: updatedUser.city || "",
        state: updatedUser.state || "",
        zipcode: updatedUser.zipcode || "",
        addresses: Array.isArray(updatedUser.addresses) ? updatedUser.addresses : [],
      },
    });
  } catch (error: any) {
    console.error("PUT /api/user/profile error:", error);
    return NextResponse.json({ error: error.message || "Failed to update profile." }, { status: 500 });
  }
}
