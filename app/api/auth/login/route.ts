import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { signJWT } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const runtime = "nodejs"; // Important for bcrypt + JWT (not Edge)

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    console.log("🔐 [LOGIN] Attempt for:", email);

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Find user with branch relation
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        branch: true,
      },
    });

    if (!user) {
      console.log("❌ [LOGIN] User not found:", email);
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    
    console.log("✅ [LOGIN] User found:", { id: user.id, email: user.email, role: user.role });

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      console.log("❌ [LOGIN] Invalid password for:", email);
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }
    
    console.log("✅ [LOGIN] Password verified");

    // Create initials from name (fallback if missing)
    const initials = user.name
      .split(" ")
      .map((part) => part[0]?.toUpperCase() || "")
      .join("")
      .slice(0, 3);

    // Generate JWT using jose (compatible with Edge Runtime)
    const token = await signJWT({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      branchId: user.branchId || undefined,
    });

    // Create response with user data
    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.name.split(" ")[0] || "",
        lastName: user.name.split(" ").slice(1).join(" ") || "",
        role: user.role,
        branchId: user.branchId || null,
        initials,
        branch: user.branch
          ? {
              id: user.branch.id,
              name: user.branch.name,
              code: user.branch.id.slice(0, 5).toUpperCase(),
            }
          : null,
      },
      token,
    });

    // Set HTTP-only cookie for middleware authentication
    response.cookies.set({
      name: "auth_token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });
    
    console.log("🍪 [LOGIN] Cookie set for:", email);
    console.log("✅ [LOGIN] Success! Returning response");

    return response;
  } catch (err: any) {
    console.error("Login API Error:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
