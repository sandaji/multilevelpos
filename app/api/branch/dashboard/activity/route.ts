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

    // Get recent sales (last 10)
    const recentSales = await prisma.salesDocument.findMany({
      where: {
        branchId: session.branchId,
        documentType: "INVOICE",
      },
      include: {
        user: {
          select: {
            name: true,
          },
        },
        customer: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
    });

    // Get recent transfers (last 5)
    const recentTransfers = await prisma.transfer.findMany({
      where: {
        OR: [
          { senderBranchId: session.branchId },
          { receiverBranchId: session.branchId },
        ],
      },
      include: {
        createdBy: {
          select: {
            name: true,
          },
        },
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
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
    });

    // Format activities
    const activities = [
      ...recentSales.map((sale) => ({
        id: sale.id,
        type: "sale" as const,
        description: `Sale to ${sale.customer.name}`,
        timestamp: sale.createdAt.toISOString(),
        user: sale.user.name,
        amount: sale.netAmount,
      })),
      ...recentTransfers.map((transfer) => ({
        id: transfer.id,
        type: "transfer" as const,
        description:
          transfer.senderBranchId === session.branchId
            ? `Transfer to ${transfer.receiverBranch.name}`
            : `Transfer from ${transfer.senderBranch.name}`,
        timestamp: transfer.createdAt.toISOString(),
        user: transfer.createdBy.name,
      })),
    ]
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )
      .slice(0, 10);

    return NextResponse.json(activities);
  } catch (error) {
    console.error("Failed to fetch branch activity:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
