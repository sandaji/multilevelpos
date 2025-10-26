import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!session.branchId) {
      return NextResponse.json(
        { message: "No branch assigned" },
        { status: 400 }
      );
    }

    // Get low stock items (quantity < 10)
    const lowStockItems = await prisma.stockBalance.findMany({
      where: {
        branchId: session.branchId,
        quantity: {
          lt: 10,
        },
      },
      include: {
        item: {
          select: {
            id: true,
            itemCode: true,
            description: true,
            unit: true,
          },
        },
      },
      orderBy: {
        quantity: "asc",
      },
      take: 20,
    });

    // Format the response
    const formattedItems = lowStockItems.map((stock) => ({
      id: stock.item.id,
      itemCode: stock.item.itemCode,
      description: stock.item.description,
      quantity: stock.quantity,
      unit: stock.item.unit,
    }));

    return NextResponse.json(formattedItems);
  } catch (error) {
    console.error("Failed to fetch low stock items:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
