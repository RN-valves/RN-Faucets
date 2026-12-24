import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { requireAdminAuth } from "@/lib/security";
import { DEFAULT_ADMIN_ROLES } from "@/lib/adminPermissions";

export const dynamic = "force-dynamic";

async function ensureRolesSeeded(db: any) {
  const col = db.collection("roles");
  const count = await col.countDocuments();
  if (count === 0) {
    const now = new Date();
    await col.insertMany(
      DEFAULT_ADMIN_ROLES.map((r) => ({
        ...r,
        createdAt: now,
        updatedAt: now,
      }))
    );
  }
}

export async function GET(request: Request) {
  try {
    const adminSession = await requireAdminAuth(request);
    if (!adminSession) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const db = mongoose.connection.db!;
    await ensureRolesSeeded(db);

    const [roles, staffUsers] = await Promise.all([
      db.collection("roles").find({}).sort({ isSystem: -1, createdAt: 1 }).toArray(),
      db
        .collection("users")
        .find({ userType: { $in: ["Admin", "Employee"] } }, { projection: { role: 1 } })
        .toArray(),
    ]);

    const roleCountMap = new Map<string, number>();
    for (const u of staffUsers) {
      const rName = String(u.role || "").trim().toLowerCase();
      if (rName) roleCountMap.set(rName, (roleCountMap.get(rName) || 0) + 1);
    }

    const enriched = roles.map((r: any) => ({
      ...r,
      _id: r._id.toString(),
      userCount: roleCountMap.get(String(r.name || "").trim().toLowerCase()) || 0,
    }));

    return NextResponse.json({ roles: enriched });
  } catch (error: any) {
    console.error("GET /api/admin/roles error:", error);
    return NextResponse.json({ error: error.message || "Failed to load roles" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const adminSession = await requireAdminAuth(request);
    if (!adminSession) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const db = mongoose.connection.db!;
    await ensureRolesSeeded(db);

    const body = await request.json();
    const name = String(body.name || "").trim();
    const department = String(body.department || "Management").trim();
    const description = String(body.description || "").trim();
    const permissions: string[] = Array.isArray(body.permissions)
      ? Array.from(new Set(body.permissions.map((p: any) => String(p).trim()).filter(Boolean)))
      : [];

    if (!name) {
      return NextResponse.json({ error: "Role / Designation name is required." }, { status: 400 });
    }
    if (permissions.length === 0) {
      return NextResponse.json(
        { error: "Please select at least 1 permission for this role." },
        { status: 400 }
      );
    }

    const existing = await db.collection("roles").findOne({
      name: { $regex: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
    });
    if (existing) {
      return NextResponse.json(
        { error: `Role "${name}" already exists.` },
        { status: 409 }
      );
    }

    const now = new Date();
    const doc = {
      name,
      department,
      description,
      permissions,
      isSystem: false,
      createdBy: adminSession.name || "Admin",
      createdAt: now,
      updatedAt: now,
    };

    const result = await db.collection("roles").insertOne(doc);
    return NextResponse.json(
      { ...doc, _id: result.insertedId.toString(), userCount: 0 },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST /api/admin/roles error:", error);
    return NextResponse.json({ error: error.message || "Failed to create role" }, { status: 500 });
  }
}
