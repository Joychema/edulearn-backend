// allow dynamic routing
export const dynamic = "force-dynamic";

// courses route
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Course from "@/lib/models/Course";
import { verifyToken, createAuthErrorResponse } from "@/lib/auth";

// GET - List all courses (public access)
export async function GET(request: NextRequest) {
  try {
    // Connect to database
    await dbConnect();

    // Fetch all courses
    const courses = await Course.find().sort({ createdAt: -1 });

    return NextResponse.json({
      message: "Courses retrieved successfully",
      courses: courses,
      count: courses.length
    });

  } catch (error) {
    console.error("Get courses error:", error);
    return NextResponse.json(
      { 
        error: "Internal server error",
        message: "Failed to retrieve courses. Please try again later."
      },
      { status: 500 }
    );
  }
}

// POST - Create a new course (instructor only)
export async function POST(request: NextRequest) {
  try {
    // Verify JWT token
    const auth = await verifyToken(request);
    
    if (!auth.valid) {
      return createAuthErrorResponse(auth.message!);
    }

    // Check if user is an instructor
    if (auth.decoded!.role !== "instructor") {
      return NextResponse.json(
        { 
          error: "Access denied",
          message: "Only instructors can create courses"
        },
        { status: 403 }
      );
    }

    // Connect to database
    await dbConnect();

    // Parse request body
    const body = await request.json();
    const { title, description, category } = body;

    // Validate required fields
    if (!title || !description) {
      return NextResponse.json(
        { 
          error: "Missing required fields",
          message: "Title and description are required"
        },
        { status: 400 }
      );
    }

    // Validate title length
    if (title.length < 3 || title.length > 100) {
      return NextResponse.json(
        { 
          error: "Invalid title",
          message: "Title must be between 3 and 100 characters"
        },
        { status: 400 }
      );
    }

    // Validate description length
    if (description.length < 10 || description.length > 1000) {
      return NextResponse.json(
        { 
          error: "Invalid description",
          message: "Description must be between 10 and 1000 characters"
        },
        { status: 400 }
      );
    }

    // Create new course
    const newCourse = new Course({
      title: title.trim(),
      description: description.trim(),
      category: category ? category.trim() : undefined,
      instructor: auth.decoded!.email // Using email as instructor identifier
    });

    // Save course to database
    const savedCourse = await newCourse.save();

    // Return success response
    const courseResponse = {
      _id: savedCourse._id,
      title: savedCourse.title,
      description: savedCourse.description,
      category: savedCourse.category,
      instructor: savedCourse.instructor,
      createdAt: savedCourse.createdAt
    };

    return NextResponse.json(
      {
        message: "Course created successfully",
        course: courseResponse
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Create course error:", error);
    
    // Handle specific MongoDB errors
    if (error instanceof Error) {
      if (error.message.includes("duplicate key")) {
        return NextResponse.json(
          { 
            error: "Course already exists",
            message: "A course with this title already exists"
          },
          { status: 409 }
        );
      }
    }

    // Generic server error
    return NextResponse.json(
      { 
        error: "Internal server error",
        message: "Failed to create course. Please try again later."
      },
      { status: 500 }
    );
  }
}

