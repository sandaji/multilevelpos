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

      // Release all reserved stock
      for (const line of transfer.transferLines) {
        await tx.stockBalance.updateMany({
          where: {
            itemId: line.itemId,
            branchId: transfer.senderBranchId,
          },
          data: {
            reserved: {
              decrement: line.quantity,
            },
          },
        });
      }

      // Update transfer status
      return await tx.transfer.update({
        where: { id: params.id },
        data: {
          status: "REJECTED",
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
    console.error("Failed to reject transfer:", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
