export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Enrollment from "@/lib/models/Enrollment";
import Lesson from "@/lib/models/Lesson";
import Course from "@/lib/models/Course";
import { verifyToken, createAuthErrorResponse } from "@/lib/auth";
import { Types } from "mongoose";

// PATCH /api/progress/:lessonId - student marks lesson progress
export async function PATCH(request: NextRequest, { params }: { params: { lessonId: string } }) {
  try {
    const auth = await verifyToken(request);
    if (!auth.valid) {
      return createAuthErrorResponse(auth.message ?? "Unauthorized", 401);
    }
    if (auth.decoded!.role !== "student" && auth.decoded!.role !== "admin") {
      return NextResponse.json(
        { error: "Access denied", message: "Only students can update progress" },
        { status: 403 }
      );
    }

    await dbConnect();

    const lesson = await Lesson.findById(params.lessonId);
    if (!lesson) {
      return NextResponse.json({ error: "Not Found", message: "Lesson not found" }, { status: 404 });
    }

    const enrollment = await Enrollment.findOne({ studentEmail: auth.decoded!.email, course: lesson.course });
    if (!enrollment) {
      return NextResponse.json(
        { error: "Forbidden", message: "You are not enrolled in this course" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { completed } = body || {};

    if (completed === true) {
      if (!enrollment.completedLessons.some((id: Types.ObjectId) => id.toString() === lesson._id.toString())) {
        enrollment.completedLessons.push(lesson._id);
      }
    } else if (completed === false) {
      enrollment.completedLessons = enrollment.completedLessons.filter((id: Types.ObjectId) => id.toString() !== lesson._id.toString());
    }

    // naive progress = percentage of lessons completed in the course
    const totalLessons = await Lesson.countDocuments({ course: lesson.course });
    const completedCount = enrollment.completedLessons.length;
    enrollment.progress = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

    await enrollment.save();

    return NextResponse.json({ message: "Progress updated", progress: enrollment.progress, completedLessons: enrollment.completedLessons });
  } catch (error) {
    console.error("Progress update error:", error);
    return NextResponse.json(
      { error: "Internal server error", message: "Failed to update progress" },
      { status: 500 }
    );
  }
}


