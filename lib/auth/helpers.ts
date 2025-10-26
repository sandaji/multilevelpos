// lib/auth/helpers.ts
import { auth } from "@/lib/auth/config";
import {prisma} from "@/lib/prisma";

export async function getCurrentUser() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return null;
    }
    
    const user = await prisma.user.findUnique({
      where: {
        id: session.user.id,
      },
      include: {
        branch: {
          select: {
            id: true,
            name: true,
            location: true,
            phone: true,
            email: true
          }
        }
      }
    });

    return user;
  } catch (error) {
    console.error("Error in getCurrentUser:", error);
    return null;
  }
}