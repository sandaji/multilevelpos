import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { z } from "zod";

const createItemSchema = z.object({
  itemCode: z.string().min(1, "Item code is required"),
  description: z.string().min(1, "Description is required"),
  unit: z.string().min(1, "Unit is required"),
  costPrice: z.number().min(0, "Cost price must be positive"),
  sellingPrice: z.number().min(0, "Selling price must be positive"),
  initialStock: z.number().min(0, "Initial stock must be positive"),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const json = await request.json();
    const result = createItemSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { message: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const {
      itemCode,
      description,
      unit,
      costPrice,
      sellingPrice,
      initialStock,
    } = result.data;

    // Check if item code already exists
    const existingItem = await prisma.item.findUnique({
      where: { itemCode },
    });

    if (existingItem) {
      return NextResponse.json(
        { message: "Item code already exists" },
        { status: 400 }
      );
    }

    // Create the item
    const item = await prisma.item.create({
      data: {
        itemCode,
        description,
        unit,
        costPrice,
        sellingPrice,
        stockBalances: {
          create: {
            branchId: session.branchId!,
            quantity: initialStock,
            reserved: 0,
          },
        },
      },
      include: {
        stockBalances: true,
      },
    });

    return NextResponse.json(item);
  } catch (error) {
    console.error("[ITEMS_POST]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query") || "";

    const items = await prisma.item.findMany({
      where: {
        OR: [
          { itemCode: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
        ],
      },
      include: {
        stockBalances: {
          where: {
            branchId: session.branchId,
          },
        },
      },
    });

    // Map the items to include the stock quantity for the current branch
    const mappedItems = items.map((item) => ({
      ...item,
      currentStock: item.stockBalances[0]?.quantity || 0,
      stockBalances: undefined, // Remove the stocks array from the response
    }));

    return NextResponse.json(mappedItems);
  } catch (error) {
    console.error("[ITEMS_GET]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
