export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Course from "@/lib/models/Course";
import Enrollment from "@/lib/models/Enrollment";
import { verifyToken, createAuthErrorResponse } from "@/lib/auth";

// POST /api/enroll/:courseId - student enrolls in a course
export async function POST(request: NextRequest, { params }: { params: { courseId: string } }) {
  try {
    const auth = await verifyToken(request);
    if (!auth.valid) {
      return createAuthErrorResponse(auth.message ?? "Unauthorized", 401);
    }
    if (auth.decoded!.role !== "student" && auth.decoded!.role !== "admin") {
      return NextResponse.json(
        { error: "Access denied", message: "Only students can enroll" },
        { status: 403 }
      );
    }

    await dbConnect();

    const course = await Course.findById(params.courseId);
    if (!course) {
      return NextResponse.json(
        { error: "Not Found", message: "Course not found" },
        { status: 404 }
      );
    }

    try {
      const enrollment = await Enrollment.create({
        studentEmail: auth.decoded!.email,
        course: course._id,
        progress: 0,
        completedLessons: []
      });
      return NextResponse.json(
        { message: "Enrolled successfully", enrollment },
        { status: 201 }
      );
    } catch (err: any) {
      if (err?.code === 11000) {
        return NextResponse.json(
          { error: "Conflict", message: "Already enrolled in this course" },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: "Bad Request", message: err?.message || "Failed to enroll" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Enroll error:", error);
    return NextResponse.json(
      { error: "Internal server error", message: "Failed to enroll" },
      { status: 500 }
    );
  }
}



