// app/api/admin/users/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const users = await prisma.user.findMany({
      include: {
        branch: {
          select: {
            name: true,
            location: true
          }
        }
      },
      orderBy: [
        {
          role: "asc"
        },
        {
          name: "asc"
        }
      ]
    });

    // Transform the data to match the expected format
    const transformedUsers = users.map(user => ({
      id: user.id,
      firstName: user.name.split(' ')[0], // Extract first name from full name
      lastName: user.name.split(' ').slice(1).join(' ') || '', // Extract last name
      email: user.email,
      role: user.role,
      isActive: true, // Assuming all users are active since there's no isActive field
      branch: user.branch ? {
        name: user.branch.name,
        code: user.branch.location.substring(0, 3).toUpperCase() // Generate code from location
      } : null
    }));

    return NextResponse.json(transformedUsers);
  } catch (error) {
    console.error("Failed to fetch users:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}