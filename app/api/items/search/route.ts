import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";

    // First, get the user's branch
    const userBranch = session.branchId;

    // Get items with stock information for the user's branch
    const items = await prisma.item.findMany({
      where: {
        OR: [
          { itemCode: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
        ],
      },
      include: userBranch
        ? {
            stockBalances: {
              where: { branchId: userBranch },
              select: { quantity: true },
            },
          }
        : undefined,
      orderBy: { itemCode: "asc" },
      take: 10,
    });

    // Format the response to include stock quantity
    const formattedItems = items.map((item) => ({
      ...item,
      stockQuantity: userBranch
        ? (item as any).stockBalances?.[0]?.quantity || 0
        : null,
      stockBalances: undefined, // Remove the stockBalances array
    }));

    return NextResponse.json(formattedItems);
  } catch (error) {
    console.error("Failed to search items:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
