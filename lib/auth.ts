import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

// TypeScript interfaces for better type safety
export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface AuthResult {
  valid: boolean;
  decoded?: JWTPayload;
  message?: string;
}

/**
 * Verifies JWT token from Authorization header
 * @param request - The incoming Request object
 * @returns AuthResult with validation status and decoded payload
 */
export async function verifyToken(request: Request): Promise<AuthResult> {
  try {
    // Get Authorization header
    const authHeader = request.headers.get("authorization");
    
    // Check if header exists and has correct format
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return { 
        valid: false, 
        message: "Missing or invalid token format. Expected: 'Bearer <token>'" 
      };
    }

    // Extract token from header
    const token = authHeader.split(" ")[1];
    
    // Check if token exists
    if (!token) {
      return { 
        valid: false, 
        message: "Token not provided" 
      };
    }

    // Check if JWT_SECRET is configured
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not configured");
      return { 
        valid: false, 
        message: "Server configuration error" 
      };
    }

    // Verify and decode the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;
    
    return { 
      valid: true, 
      decoded 
    };

  } catch (error: any) {
    console.error("JWT verification failed:", error.message);
    
    // Handle specific JWT errors
    if (error.name === "TokenExpiredError") {
      return { 
        valid: false, 
        message: "Token has expired" 
      };
    }
    
    if (error.name === "JsonWebTokenError") {
      return { 
        valid: false, 
        message: "Invalid token" 
      };
    }
    
    if (error.name === "NotBeforeError") {
      return { 
        valid: false, 
        message: "Token not active" 
      };
    }

    // Generic error
    return { 
      valid: false, 
      message: "Token verification failed" 
    };
  }
}

/**
 * Helper function to create a standardized error response for authentication failures
 * @param message - Error message to return
 * @param status - HTTP status code (default: 401)
 * @returns NextResponse with error details
 */
export function createAuthErrorResponse(message: string, status: number = 401): NextResponse {
  return NextResponse.json(
    { 
      error: "Authentication failed",
      message: message 
    },
    { status }
  );
}

/**
 * Helper function to check if user has required role
 * @param userRole - User's role from JWT payload
 * @param requiredRoles - Array of allowed roles
 * @returns boolean indicating if user has required role
 */
export function hasRequiredRole(userRole: string, requiredRoles: string[]): boolean {
  return requiredRoles.includes(userRole);
}

/**
 * Middleware function for role-based access control
 * @param request - The incoming Request object
 * @param requiredRoles - Array of roles that can access the resource
 * @returns AuthResult with validation status
 */
export async function verifyTokenWithRole(
  request: Request, 
  requiredRoles: string[]
): Promise<AuthResult> {
  const auth = await verifyToken(request);
  
  if (!auth.valid) {
    return auth;
  }

  // Check if user has required role
  if (!hasRequiredRole(auth.decoded!.role, requiredRoles)) {
    return {
      valid: false,
      message: `Access denied. Required roles: ${requiredRoles.join(", ")}`
    };
  }

  return auth;
}
