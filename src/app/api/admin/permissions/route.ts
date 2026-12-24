import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { requireAdminAuth } from "@/lib/security";
import { LARAVEL_PERMISSIONS } from "@/lib/adminPermissions";

export const dynamic = "force-dynamic";

async function ensurePermissionsSeeded(db: any) {
  const col = db.collection("permissions");
  const count = await col.countDocuments();
  if (count === 0) {
    const now = new Date();
    await col.insertMany(
      LARAVEL_PERMISSIONS.map((p) => ({
        ...p,
        isSystem: true,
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
    await ensurePermissionsSeeded(db);

    const permissions = await db
      .collection("permissions")
      .find({})
      .sort({ module: 1, name: 1 })
      .toArray();

    return NextResponse.json({
      permissions: permissions.map((p: any) => ({
        ...p,
        _id: p._id.toString(),
      })),
    });
  } catch (error: any) {
    console.error("GET /api/admin/permissions error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to load permissions" },
      { status: 500 }
    );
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
    await ensurePermissionsSeeded(db);

    const body = await request.json();
    const name = String(body.name || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-");
    const label = String(body.label || name).trim();
    const moduleName = String(body.module || "Custom Permissions").trim();
    const action = String(body.action || "special").trim();

    if (!name || !/^[a-z0-9._\-]+$/i.test(name)) {
      return NextResponse.json(
        { error: "Valid permission key is required (e.g. product-export or report-view)." },
        { status: 400 }
      );
    }

    const existing = await db.collection("permissions").findOne({ name });
    if (existing) {
      return NextResponse.json(
        { error: `Permission "${name}" already exists.` },
        { status: 409 }
      );
    }

    const now = new Date();
    const doc = {
      name,
      label,
      module: moduleName,
      action,
      isSystem: false,
      createdAt: now,
      updatedAt: now,
    };

    const result = await db.collection("permissions").insertOne(doc);
    return NextResponse.json({ ...doc, _id: result.insertedId.toString() }, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/admin/permissions error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create permission" },
      { status: 500 }
    );
  }
}
