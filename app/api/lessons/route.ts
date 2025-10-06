export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Lesson from "@/lib/models/Lesson";
import Course from "@/lib/models/Course";
import { verifyToken, createAuthErrorResponse } from "@/lib/auth";

// POST /api/lessons  - create lesson (instructors only)
export async function POST(request: NextRequest) {
  try {
    const auth = await verifyToken(request);
    if (!auth.valid) {
      return createAuthErrorResponse(auth.message ?? "Unauthorized", 401);
    }
    const role = auth.decoded!.role;
    const isAdmin = role === "admin";
    if (!isAdmin && role !== "instructor") {
      return NextResponse.json(
        { error: "Access denied", message: "Only instructors can create lessons" },
        { status: 403 }
      );
    }

    await dbConnect();

    const body = await request.json();
    const { title, description, videoUrl, duration, courseId } = body || {};

    if (!title || !description || !videoUrl || !duration || !courseId) {
      return NextResponse.json(
        { error: "Missing required fields", message: "title, description, videoUrl, duration, courseId required" },
        { status: 400 }
      );
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return NextResponse.json(
        { error: "Not Found", message: "Course not found" },
        { status: 404 }
      );
    }
    if (!isAdmin && course.instructor !== auth.decoded!.email) {
      return NextResponse.json(
        { error: "Forbidden", message: "You do not own this course" },
        { status: 403 }
      );
    }

    const lesson = await Lesson.create({
      title: String(title).trim(),
      description: String(description).trim(),
      videoUrl: String(videoUrl).trim(),
      duration: Number(duration),
      course: course._id,
    });

    return NextResponse.json(
      { message: "Lesson created successfully", lesson },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create lesson error:", error);
    return NextResponse.json(
      { error: "Internal server error", message: "Failed to create lesson" },
      { status: 500 }
    );
  }
}


