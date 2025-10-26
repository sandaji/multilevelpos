import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { z } from "zod";

const updateItemSchema = z.object({
  itemCode: z.string().min(1, "Item code is required").optional(),
  description: z.string().min(1, "Description is required").optional(),
  unit: z.string().min(1, "Unit is required").optional(),
  costPrice: z.number().min(0, "Cost price must be positive").optional(),
  sellingPrice: z.number().min(0, "Selling price must be positive").optional(),
});

// GET single item
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const item = await prisma.item.findUnique({
      where: { id: params.id },
      include: {
        stockBalances: {
          where: session.branchId ? { branchId: session.branchId } : undefined,
        },
      },
    });

    if (!item) {
      return NextResponse.json({ message: "Item not found" }, { status: 404 });
    }

    const itemWithStock = {
      ...item,
      stockQuantity: item.stockBalances[0]?.quantity || 0,
      stockBalances: undefined,
    };

    return NextResponse.json(itemWithStock);
  } catch (error) {
    console.error("[ITEM_GET]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}

// UPDATE item
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const json = await request.json();
    const result = updateItemSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { message: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const data = result.data;

    // Check if itemCode is being updated and already exists
    if (data.itemCode) {
      const existingItem = await prisma.item.findFirst({
        where: {
          itemCode: data.itemCode,
          NOT: { id: params.id },
        },
      });

      if (existingItem) {
        return NextResponse.json(
          { message: "Item code already exists" },
          { status: 400 }
        );
      }
    }

    const item = await prisma.item.update({
      where: { id: params.id },
      data,
      include: {
        stockBalances: {
          where: session.branchId ? { branchId: session.branchId } : undefined,
        },
      },
    });

    const itemWithStock = {
      ...item,
      stockQuantity: item.stockBalances[0]?.quantity || 0,
      stockBalances: undefined,
    };

    return NextResponse.json(itemWithStock);
  } catch (error) {
    console.error("[ITEM_PATCH]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}

// DELETE item
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Check if item has any sales lines or transfers
    const itemUsage = await prisma.item.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            salesLines: true,
            transferLines: true,
          },
        },
      },
    });

    if (!itemUsage) {
      return NextResponse.json({ message: "Item not found" }, { status: 404 });
    }

    if (itemUsage._count.salesLines > 0 || itemUsage._count.transferLines > 0) {
      return NextResponse.json(
        {
          message:
            "Cannot delete item that has been used in sales or transfers",
        },
        { status: 400 }
      );
    }

    // Delete stock balances first
    await prisma.stockBalance.deleteMany({
      where: { itemId: params.id },
    });

    // Delete the item
    await prisma.item.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Item deleted successfully" });
  } catch (error) {
    console.error("[ITEM_DELETE]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
