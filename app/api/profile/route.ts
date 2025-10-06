// Example protected API route demonstrating JWT verification
import { NextResponse } from "next/server";
import { verifyToken, createAuthErrorResponse } from "@/lib/auth";
import dbConnect from "@/lib/db";
import User from "@/lib/models/User";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    // Verify JWT token
    const auth = await verifyToken(request);
    
    if (!auth.valid) {
      return createAuthErrorResponse(auth.message!);
    }

    // Connect to database
    await dbConnect();

    // Get user profile (excluding password)
    const user = await User.findById(auth.decoded!.userId).select("-password");
    
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Profile retrieved successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      },
      tokenInfo: {
        userId: auth.decoded!.userId,
        email: auth.decoded!.email,
        role: auth.decoded!.role
      }
    });

  } catch (error) {
    console.error("Profile fetch error:", error);
    return NextResponse.json(
      { 
        error: "Internal server error",
        message: "Something went wrong. Please try again later."
      },
      { status: 500 }
    );
  }
}
