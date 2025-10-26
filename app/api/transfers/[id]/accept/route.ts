import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { lines } = await req.json();

    const transfer = await prisma.$transaction(async (tx) => {
      // Get the transfer
      const transfer = await tx.transfer.findUnique({
        where: { id: params.id },
        include: {
          transferLines: true,
        },
      });

      if (!transfer) {
        throw new Error("Transfer not found");
      }

      if (transfer.status !== "PENDING") {
        throw new Error("Transfer is not pending");
      }

      // Update transfer lines with received quantities
      for (const line of lines) {
        await tx.transferLine.update({
          where: { id: line.lineId },
          data: {
            receivedQty: line.receivedQuantity,
            variance: line.variance,
            reason: line.reason,
          },
        });

        // Get the line details
        const transferLine = transfer.transferLines.find(
          (l) => l.id === line.lineId
        );

        if (!transferLine) continue;

        // Release reserved stock from sender
        await tx.stockBalance.updateMany({
          where: {
            itemId: transferLine.itemId,
            branchId: transfer.senderBranchId,
          },
          data: {
            quantity: {
              decrement: transferLine.quantity,
            },
            reserved: {
              decrement: transferLine.quantity,
            },
          },
        });

        // Add received stock to receiver
        await tx.stockBalance.upsert({
          where: {
            itemId_branchId: {
              itemId: transferLine.itemId,
              branchId: transfer.receiverBranchId,
            },
          },
          create: {
            itemId: transferLine.itemId,
            branchId: transfer.receiverBranchId,
            quantity: line.receivedQuantity,
            reserved: 0,
          },
          update: {
            quantity: {
              increment: line.receivedQuantity,
            },
          },
        });
      }

      // Update transfer status
      return await tx.transfer.update({
        where: { id: params.id },
        data: {
          status: "APPROVED",
          approvedById: session.sub,
        },
        include: {
          transferLines: {
            include: {
              item: true,
            },
          },
        },
      });
    });

    return NextResponse.json(transfer);
  } catch (error) {
    console.error("Failed to accept transfer:", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
