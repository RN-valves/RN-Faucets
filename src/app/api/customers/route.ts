import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { requireAdminAuth, escapeRegex, sanitizeObject } from "@/lib/security";
import { hashPassword } from "@/lib/password";

export async function GET(request: Request) {
  try {
    const adminSession = await requireAdminAuth(request);
    if (!adminSession) {
      return NextResponse.json(
        { error: "Unauthorized. Admin privileges required to view customer directory." },
        { status: 401 }
      );
    }

    await connectDB();
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") || "";
    const type = searchParams.get("type") || "All";
    const approval = searchParams.get("approval") || "All";

    const query: any = {};

    if (q) {
      const safeQ = escapeRegex(q);
      query.$or = [
        { name: { $regex: safeQ, $options: "i" } },
        { email: { $regex: safeQ, $options: "i" } },
        { mobile: { $regex: safeQ, $options: "i" } },
        { userCode: { $regex: safeQ, $options: "i" } },
        { businessName: { $regex: safeQ, $options: "i" } },
        { gstNumber: { $regex: safeQ, $options: "i" } },
      ];
    }

    if (type !== "All") {
      if (type === "Admin") {
        query.userType = { $in: ["Admin", "Employee"] };
      } else {
        query.userType = type;
      }
    }

    if (approval !== "All") {
      query.approvalStatus = approval;
    }

    const users = await User.find(query).select("-password -local_password").sort({ createdAt: -1 }).lean();

    const pendingCount = await User.countDocuments({ approvalStatus: "Pending" });
    const businessCount = await User.countDocuments({ userType: "Business" });
    const customerCount = await User.countDocuments({ userType: "Customer" });
    const adminCount = await User.countDocuments({ userType: { $in: ["Admin", "Employee"] } });

    return NextResponse.json({
      users,
      counts: {
        total: users.length,
        pending: pendingCount,
        business: businessCount,
        customer: customerCount,
        admin: adminCount,
      },
    });
  } catch (error: any) {
    console.error("GET /api/customers error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch customers" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const adminSession = await requireAdminAuth(request);
    if (!adminSession) {
      return NextResponse.json(
        { error: "Unauthorized. Admin privileges required to create accounts manually." },
        { status: 401 }
      );
    }

    await connectDB();
    const body = await request.json();

    if (!body.mobile || !body.name) {
      return NextResponse.json(
        { error: "Mobile number and name are required." },
        { status: 400 }
      );
    }

    const cleanMobile = String(body.mobile).replace(/\D/g, "").slice(-10);
    if (cleanMobile.length !== 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const existingMobile = await User.findOne({
      $or: [{ mobile: cleanMobile }, { mobile: `+91${cleanMobile}` }, { mobile: `91${cleanMobile}` }],
    }).lean();
    if (existingMobile) {
      return NextResponse.json(
        { error: `Mobile number ${cleanMobile} is already registered to "${existingMobile.name || existingMobile.userCode}".` },
        { status: 409 }
      );
    }

    const cleanEmail = String(body.email || "").trim().toLowerCase();
    const userCode =
      String(body.userCode || "").trim() ||
      `RN-${(body.userType || "EMP").toUpperCase().substring(0, 3)}-${Date.now().toString().slice(-5)}`;

    const rawPassword = String(body.password || "").trim() || cleanMobile;
    const hashedPassword = hashPassword(rawPassword);

    const newUser = await User.create({
      ...sanitizeObject(body),
      name: String(body.name).trim(),
      email: cleanEmail,
      mobile: cleanMobile,
      userCode,
      password: hashedPassword,
      local_password: "",
      status: body.status === "InActive" ? "InActive" : "Active",
      reportingIds: Array.isArray(body.reportingIds) ? body.reportingIds : [],
      department: String(body.department || "").trim(),
      permissions: Array.isArray(body.permissions) ? body.permissions : [],
      createdBy: adminSession.name || "Admin",
      approvalStatus: body.approvalStatus || (body.userType === "Business" ? "Pending" : "Approved"),
    });

    const safeUser = newUser.toObject();
    delete (safeUser as any).password;
    delete (safeUser as any).local_password;

    return NextResponse.json(safeUser, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/customers error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create user record" },
      { status: 500 }
    );
  }
}
