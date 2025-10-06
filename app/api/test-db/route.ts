import { NextResponse } from "next/server";
import dbConnect from "@/lib/db"; // we'll create this helper in lib/

export async function GET() {
  try {
    await dbConnect(); // try connecting to MongoDB
    return NextResponse.json({ message: "✅ MongoDB connection successful!" });
  } catch (error: any) {
    console.error("MongoDB connection error:", error);
    return NextResponse.json(
      { message: "❌ MongoDB connection failed", error: error.message },
      { status: 500 }
    );
  }
}
