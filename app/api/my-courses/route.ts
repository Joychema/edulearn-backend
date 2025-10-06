export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Enrollment from "@/lib/models/Enrollment";
import Course from "@/lib/models/Course";
import { verifyToken, createAuthErrorResponse } from "@/lib/auth";

// GET /api/my-courses - list courses a student is enrolled in
export async function GET(request: NextRequest) {
  try {
    const auth = await verifyToken(request);
    if (!auth.valid) {
      return createAuthErrorResponse(auth.message ?? "Unauthorized", 401);
    }
    if (auth.decoded!.role !== "student" && auth.decoded!.role !== "admin") {
      return NextResponse.json(
        { error: "Access denied", message: "Only students can view their courses" },
        { status: 403 }
      );
    }

    await dbConnect();

    const enrollments = await Enrollment.find({ studentEmail: auth.decoded!.email }).populate({ path: "course", model: Course });
    const courses = enrollments.map((e) => e.course);
    return NextResponse.json({ message: "Enrolled courses retrieved", courses, count: courses.length });
  } catch (error) {
    console.error("My courses error:", error);
    return NextResponse.json(
      { error: "Internal server error", message: "Failed to retrieve enrolled courses" },
      { status: 500 }
    );
  }
}



