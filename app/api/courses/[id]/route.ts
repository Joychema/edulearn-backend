// Enable dynamic rendering so fresh data/auth is evaluated per request
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Course from "@/lib/models/Course";
import { verifyToken, createAuthErrorResponse } from "@/lib/auth";

// Route parameter type for `[id]`
type RouteParams = { params: { id: string } };

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    // 1) Ensure DB connection
    await dbConnect();

    // 2) Verify JWT from Authorization header
    const auth = await verifyToken(request);
    if (!auth.valid) {
      return createAuthErrorResponse(auth.message ?? "Unauthorized", 401);
    }

    const decoded = auth.decoded!;

    // 3) Load target course
    const course = await Course.findById(params.id);
    if (!course) {
      return NextResponse.json(
        { error: "Not Found", message: "Course not found" },
        { status: 404 }
      );
    }

    // 4) Only the owning instructor (or an admin) can update
    const isInstructor = decoded.role === "instructor" && course.instructor === decoded.email;
    const isAdmin = decoded.role === "admin"; // future-proof for admin override

    if (!isInstructor && !isAdmin) {
      return NextResponse.json(
        { error: "Forbidden", message: "You do not have permission to update this course" },
        { status: 403 }
      );
    }

    // 5) Parse and apply allowed fields
    let body: any;
    try {
      body = await request.json();
    } catch (e) {
      return NextResponse.json(
        { error: "Bad Request", message: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const { title, description, category } = body ?? {};

    if (title !== undefined) course.title = String(title).trim();
    if (description !== undefined) course.description = String(description).trim();
    if (category !== undefined) course.category = category ? String(category).trim() : undefined;

    try {
      // 6) Persist changes and surface validation errors clearly
      await course.save();
    } catch (err: any) {
      return NextResponse.json(
        { error: "Bad Request", message: err?.message || "Failed to update course" },
        { status: 400 }
      );
    }

    // 7) Shape a stable response payload
    return NextResponse.json({
      message: "Course updated successfully",
      course: {
        _id: course._id,
        title: course.title,
        description: course.description,
        category: course.category,
        instructor: course.instructor,
        createdAt: course.createdAt
      }
    });
  } catch (error) {
    console.error("Update course error:", error);
    return NextResponse.json(
      { error: "Internal server error", message: "Failed to update course" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    // 1) Ensure DB connection
    await dbConnect();

    // 2) Verify JWT from Authorization header
    const auth = await verifyToken(request);
    if (!auth.valid) {
      return createAuthErrorResponse(auth.message ?? "Unauthorized", 401);
    }

    const decoded = auth.decoded!;

    // 3) Load target course
    const course = await Course.findById(params.id);
    if (!course) {
      return NextResponse.json(
        { error: "Not Found", message: "Course not found" },
        { status: 404 }
      );
    }

    // 4) Only the owning instructor (or an admin) can delete
    const isInstructor = decoded.role === "instructor" && course.instructor === decoded.email;
    const isAdmin = decoded.role === "admin"; // future-proof for admin override

    if (!isInstructor && !isAdmin) {
      return NextResponse.json(
        { error: "Forbidden", message: "You do not have permission to delete this course" },
        { status: 403 }
      );
    }

    // 5) Perform deletion
    await Course.findByIdAndDelete(params.id);

    // 6) Confirm
    return NextResponse.json({ message: "Course deleted successfully" });
  } catch (error) {
    console.error("Delete course error:", error);
    return NextResponse.json(
      { error: "Internal server error", message: "Failed to delete course" },
      { status: 500 }
    );
  }
}


