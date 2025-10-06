// allow dynamic routing
export const dynamic = "force-dynamic"; 

// signup route
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/db";
import User from "@/lib/models/User";

export async function POST(request: NextRequest) {
  try {
    // Connect to database
    await dbConnect();

    // Parse request body
    const body = await request.json();
    const { name, email, password } = body;

    // Validate required fields
    if (!name || !email || !password) {
      return NextResponse.json(
        { 
          error: "Missing required fields",
          details: "Name, email, and password are required"
        },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { 
          error: "Invalid email format",
          details: "Please provide a valid email address"
        },
        { status: 400 }
      );
    }

    // Validate password length
    if (password.length < 6) {
      return NextResponse.json(
        { 
          error: "Password too short",
          details: "Password must be at least 6 characters long"
        },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json(
        { 
          error: "User already exists",
          details: "A user with this email already exists"
        },
        { status: 409 }
      );
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    const newUser = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: "student" // Default role
    });

    // Save user to database
    const savedUser = await newUser.save();

    // Return success response (exclude password)
    const userResponse = {
      _id: savedUser._id,
      name: savedUser.name,
      email: savedUser.email,
      role: savedUser.role,
      createdAt: savedUser.createdAt
    };

    return NextResponse.json(
      {
        message: "User registered successfully",
        user: userResponse
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Signup error:", error);
    
    // Handle specific MongoDB errors
    if (error instanceof Error) {
      if (error.message.includes("duplicate key")) {
        return NextResponse.json(
          { 
            error: "User already exists",
            details: "A user with this email already exists"
          },
          { status: 409 }
        );
      }
    }

    // Generic server error
    return NextResponse.json(
      { 
        error: "Internal server error",
        details: "Something went wrong. Please try again later."
      },
      { status: 500 }
    );
  }
}
