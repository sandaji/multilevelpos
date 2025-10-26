import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const transfers = await prisma.transfer.findMany({
      include: {
        senderBranch: {
          select: {
            name: true,
          },
        },
        receiverBranch: {
          select: {
            name: true,
          },
        },
        transferLines: {
          include: {
            item: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(transfers);
  } catch (error) {
    console.error("Failed to fetch transfers:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { senderBranchId, receiverBranchId, driverName, vehicleRef, items } =
      body;

    // Generate transfer number
    const lastTransfer = await prisma.transfer.findFirst({
      orderBy: {
        transferNo: "desc",
      },
    });

    const nextNumber = lastTransfer
      ? parseInt(lastTransfer.transferNo.split("-")[1]) + 1
      : 1;
    const transferNo = `TRF-${nextNumber.toString().padStart(4, "0")}`;

    // Create transfer and lines in a transaction
    const transfer = await prisma.$transaction(async (tx) => {
      // Create transfer header
      const transfer = await tx.transfer.create({
        data: {
          transferNo,
          senderBranchId,
          receiverBranchId,
          driverName,
          vehicleRef,
          status: "PENDING",
          createdById: session.sub,
        },
      });

      // Create transfer lines and reserve stock
      for (const item of items) {
        // Reserve stock in sender branch
        const stockBalance = await tx.stockBalance.findFirst({
          where: {
            itemId: item.itemId,
            branchId: senderBranchId,
          },
        });

        if (
          !stockBalance ||
          stockBalance.quantity - stockBalance.reserved < item.quantity
        ) {
          throw new Error(`Insufficient stock for item ${item.itemId}`);
        }

        await tx.stockBalance.update({
          where: {
            id: stockBalance.id,
          },
          data: {
            reserved: {
              increment: item.quantity,
            },
          },
        });

        // Create transfer line
        await tx.transferLine.create({
          data: {
            transferId: transfer.id,
            itemId: item.itemId,
            quantity: item.quantity,
          },
        });
      }

      return transfer;
    });

    return NextResponse.json(transfer);
  } catch (error) {
    console.error("Failed to create transfer:", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
