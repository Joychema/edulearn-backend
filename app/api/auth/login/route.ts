// allow dynamic routing
export const dynamic = "force-dynamic";

// login route
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dbConnect from "@/lib/db";
import User from "@/lib/models/User";

export async function POST(request: NextRequest) {
  try {
    // Connect to database
    await dbConnect();

    // Parse request body
    const body = await request.json();
    const { email, password } = body;

    // Validate required fields
    if (!email || !password) {
      return NextResponse.json(
        { 
          error: "Missing required fields",
          details: "Email and password are required"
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

    // Find user in database
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return NextResponse.json(
        { 
          error: "Invalid credentials",
          details: "No user found with this email address"
        },
        { status: 400 }
      );
    }

    // Compare passwords
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { 
          error: "Invalid credentials",
          details: "Incorrect password"
        },
        { status: 401 }
      );
    }

    // Check if JWT_SECRET is configured
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not configured");
      return NextResponse.json(
        { 
          error: "Server configuration error",
          details: "JWT secret is not configured"
        },
        { status: 500 }
      );
    }

    // Create JWT token
    const token = jwt.sign(
      { 
        userId: user._id, 
        email: user.email, 
        role: user.role 
      },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );

    // Return success response (exclude password)
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt
    };

    return NextResponse.json(
      {
        message: "Login successful",
        user: userResponse,
        token: token
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Login error:", error);
    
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
