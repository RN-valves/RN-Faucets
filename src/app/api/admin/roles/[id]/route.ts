import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { requireAdminAuth } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const adminSession = await requireAdminAuth(request);
    if (!adminSession) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const db = mongoose.connection.db!;
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid role ID" }, { status: 400 });
    }

    const body = await request.json();
    const name = String(body.name || "").trim();
    const department = String(body.department || "Management").trim();
    const description = String(body.description || "").trim();
    const permissions: string[] = Array.isArray(body.permissions)
      ? Array.from(new Set(body.permissions.map((p: any) => String(p).trim()).filter(Boolean)))
      : [];
    const syncToStaff = Boolean(body.syncToStaff);

    if (!name) {
      return NextResponse.json({ error: "Role name is required." }, { status: 400 });
    }
    if (permissions.length === 0) {
      return NextResponse.json(
        { error: "Please select at least 1 permission for this role." },
        { status: 400 }
      );
    }

    const oid = new mongoose.Types.ObjectId(id);
    const existing = await db.collection("roles").findOne({ _id: oid });
    if (!existing) {
      return NextResponse.json({ error: "Role not found." }, { status: 404 });
    }

    const finalName = existing.name === "Super Admin" ? "Super Admin" : name;
    const finalPerms = existing.name === "Super Admin" ? ["all"] : permissions;

    await db.collection("roles").updateOne(
      { _id: oid },
      {
        $set: {
          name: finalName,
          department,
          description,
          permissions: finalPerms,
          updatedAt: new Date(),
        },
      }
    );

    // Optional: sync role rename & updated permissions to all staff members holding this role
    if (existing.name !== finalName) {
      await db.collection("users").updateMany(
        { role: existing.name, userType: { $in: ["Admin", "Employee"] } },
        { $set: { role: finalName } }
      );
    }
    if (syncToStaff) {
      await db.collection("users").updateMany(
        { role: finalName, userType: { $in: ["Admin", "Employee"] } },
        { $set: { permissions: finalPerms, department } }
      );
    }

    const updated = await db.collection("roles").findOne({ _id: oid });
    return NextResponse.json({ ...updated, _id: updated?._id.toString() });
  } catch (error: any) {
    console.error("PUT /api/admin/roles/[id] error:", error);
    return NextResponse.json({ error: error.message || "Failed to update role" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const adminSession = await requireAdminAuth(request);
    if (!adminSession) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const db = mongoose.connection.db!;
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid role ID" }, { status: 400 });
    }

    const oid = new mongoose.Types.ObjectId(id);
    const existing = await db.collection("roles").findOne({ _id: oid });
    if (!existing) {
      return NextResponse.json({ error: "Role not found." }, { status: 404 });
    }
    if (existing.name === "Super Admin") {
      return NextResponse.json(
        { error: "Super Admin is a protected system role and cannot be deleted." },
        { status: 403 }
      );
    }

    await db.collection("roles").deleteOne({ _id: oid });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("DELETE /api/admin/roles/[id] error:", error);
    return NextResponse.json({ error: error.message || "Failed to delete role" }, { status: 500 });
  }
}
