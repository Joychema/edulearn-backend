export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Lesson from "@/lib/models/Lesson";
import Course from "@/lib/models/Course";
import { verifyToken, createAuthErrorResponse } from "@/lib/auth";

// GET /api/lessons/:courseId - list lessons for a course (instructors only, for management)
export async function GET(request: NextRequest, { params }: { params: { courseId: string } }) {
  try {
    const auth = await verifyToken(request);
    if (!auth.valid) {
      return createAuthErrorResponse(auth.message ?? "Unauthorized", 401);
    }
    if (auth.decoded!.role !== "instructor" && auth.decoded!.role !== "admin") {
      return NextResponse.json(
        { error: "Access denied", message: "Only instructors can view lessons for management" },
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
    if (course.instructor !== auth.decoded!.email && auth.decoded!.role !== "admin") {
      return NextResponse.json(
        { error: "Forbidden", message: "You do not own this course" },
        { status: 403 }
      );
    }

    const lessons = await Lesson.find({ course: course._id }).sort({ createdAt: -1 });
    return NextResponse.json({ message: "Lessons retrieved successfully", lessons, count: lessons.length });
  } catch (error) {
    console.error("Get lessons error:", error);
    return NextResponse.json(
      { error: "Internal server error", message: "Failed to retrieve lessons" },
      { status: 500 }
    );
  }
}



