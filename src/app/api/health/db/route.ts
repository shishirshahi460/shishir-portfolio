import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { allModels, ContactMessage } from "@/models";

export const dynamic = "force-dynamic";

export async function GET() {
  // Yo test route production ma band
  if (process.env.NODE_ENV === "production") {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    await connectDB();
    await mongoose.connection.db!.admin().ping();

    // Index haru banaune ra pratyek collection ma kati document chha herne
    const collections: Record<string, number> = {};
    for (const [name, model] of Object.entries(allModels)) {
      await model.createIndexes();
      collections[name] = await model.countDocuments();
    }

    // Write -> read -> delete test
    const created = await ContactMessage.create({
      name: "Health check",
      email: "health@example.com",
      subject: "Database test",
      message: "Yo database write test ho, aafai delete huncha.",
      source: "health-check",
    });
    const found = await ContactMessage.findById(created._id).lean();
    await ContactMessage.deleteOne({ _id: created._id });

    return NextResponse.json({
      ok: true,
      database: mongoose.connection.name,
      writeReadDelete: Boolean(found),
      collections,
    });
  } catch (error) {
    console.error("[db-health]", error);
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
