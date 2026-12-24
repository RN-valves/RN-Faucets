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
      return NextResponse.json({ error: "Invalid permission ID" }, { status: 400 });
    }

    const body = await request.json();
    const name = String(body.name || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-");
    const label = String(body.label || name).trim();
    const moduleName = String(body.module || "Custom Permissions").trim();
    const action = String(body.action || "special").trim();

    if (!name) {
      return NextResponse.json({ error: "Permission key is required." }, { status: 400 });
    }

    const oid = new mongoose.Types.ObjectId(id);
    const existing = await db.collection("permissions").findOne({ _id: oid });
    if (!existing) {
      return NextResponse.json({ error: "Permission not found." }, { status: 404 });
    }

    await db.collection("permissions").updateOne(
      { _id: oid },
      { $set: { name, label, module: moduleName, action, updatedAt: new Date() } }
    );

    const updated = await db.collection("permissions").findOne({ _id: oid });
    return NextResponse.json({ ...updated, _id: updated?._id.toString() });
  } catch (error: any) {
    console.error("PUT /api/admin/permissions/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update permission" },
      { status: 500 }
    );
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
      return NextResponse.json({ error: "Invalid permission ID" }, { status: 400 });
    }

    const oid = new mongoose.Types.ObjectId(id);
    const existing = await db.collection("permissions").findOne({ _id: oid });
    if (!existing) {
      return NextResponse.json({ error: "Permission not found." }, { status: 404 });
    }

    await db.collection("permissions").deleteOne({ _id: oid });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("DELETE /api/admin/permissions/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete permission" },
      { status: 500 }
    );
  }
}
