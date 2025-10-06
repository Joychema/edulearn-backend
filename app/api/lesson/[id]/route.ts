export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Lesson from "@/lib/models/Lesson";
import Course from "@/lib/models/Course";
import { verifyToken, createAuthErrorResponse } from "@/lib/auth";

// PUT /api/lesson/:id - update lesson (instructors or admin; must own course)
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await verifyToken(request);
    if (!auth.valid) {
      return createAuthErrorResponse(auth.message ?? "Unauthorized", 401);
    }

    const role = auth.decoded!.role;
    const isAdmin = role === "admin";
    if (!isAdmin && role !== "instructor") {
      return NextResponse.json(
        { error: "Access denied", message: "Only instructors can update lessons" },
        { status: 403 }
      );
    }

    await dbConnect();

    const lesson = await Lesson.findById(params.id);
    if (!lesson) {
      return NextResponse.json({ error: "Not Found", message: "Lesson not found" }, { status: 404 });
    }

    const course = await Course.findById(lesson.course);
    if (!course) {
      return NextResponse.json({ error: "Not Found", message: "Parent course not found" }, { status: 404 });
    }
    if (!isAdmin && course.instructor !== auth.decoded!.email) {
      return NextResponse.json(
        { error: "Forbidden", message: "You do not own this course" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, description, videoUrl, duration } = body || {};

    if (title !== undefined) lesson.title = String(title).trim();
    if (description !== undefined) lesson.description = String(description).trim();
    if (videoUrl !== undefined) lesson.videoUrl = String(videoUrl).trim();
    if (duration !== undefined) lesson.duration = Number(duration);

    await lesson.save();

    return NextResponse.json({ message: "Lesson updated successfully", lesson });
  } catch (error) {
    console.error("Update lesson error:", error);
    return NextResponse.json(
      { error: "Internal server error", message: "Failed to update lesson" },
      { status: 500 }
    );
  }
}

// DELETE /api/lesson/:id - delete lesson (instructors or admin; must own course)
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await verifyToken(request);
    if (!auth.valid) {
      return createAuthErrorResponse(auth.message ?? "Unauthorized", 401);
    }

    const role = auth.decoded!.role;
    const isAdmin = role === "admin";
    if (!isAdmin && role !== "instructor") {
      return NextResponse.json(
        { error: "Access denied", message: "Only instructors can delete lessons" },
        { status: 403 }
      );
    }

    await dbConnect();

    const lesson = await Lesson.findById(params.id);
    if (!lesson) {
      return NextResponse.json({ error: "Not Found", message: "Lesson not found" }, { status: 404 });
    }

    const course = await Course.findById(lesson.course);
    if (!course) {
      return NextResponse.json({ error: "Not Found", message: "Parent course not found" }, { status: 404 });
    }
    if (!isAdmin && course.instructor !== auth.decoded!.email) {
      return NextResponse.json(
        { error: "Forbidden", message: "You do not own this course" },
        { status: 403 }
      );
    }

    await Lesson.findByIdAndDelete(params.id);
    return NextResponse.json({ message: "Lesson deleted successfully" });
  } catch (error) {
    console.error("Delete lesson error:", error);
    return NextResponse.json(
      { error: "Internal server error", message: "Failed to delete lesson" },
      { status: 500 }
    );
  }
}


