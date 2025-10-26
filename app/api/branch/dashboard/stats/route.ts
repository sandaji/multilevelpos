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

    // Get today's date range
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get start of current month
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // Fetch all stats in parallel
    const [
      todaySalesResult,
      todayTransactions,
      lowStockItems,
      pendingTransfers,
      monthlySalesResult,
      customerCount,
      pendingApprovalsCount,
    ] = await Promise.all([
      // Today's sales
      prisma.salesDocument.aggregate({
        where: {
          branchId: session.branchId,
          documentType: "INVOICE",
          createdAt: {
            gte: today,
            lt: tomorrow,
          },
        },
        _sum: {
          netAmount: true,
        },
      }),

      // Today's transaction count
      prisma.salesDocument.count({
        where: {
          branchId: session.branchId,
          documentType: "INVOICE",
          createdAt: {
            gte: today,
            lt: tomorrow,
          },
        },
      }),

      // Low stock items (quantity < 10)
      prisma.stockBalance.count({
        where: {
          branchId: session.branchId,
          quantity: {
            lt: 10,
          },
        },
      }),

      // Pending transfers (incoming to this branch)
      prisma.transfer.count({
        where: {
          receiverBranchId: session.branchId,
          status: "PENDING",
        },
      }),

      // Monthly sales
      prisma.salesDocument.aggregate({
        where: {
          branchId: session.branchId,
          documentType: "INVOICE",
          createdAt: {
            gte: startOfMonth,
          },
        },
        _sum: {
          netAmount: true,
        },
      }),

      // Customer count
      prisma.customer.count(),

      // Pending approvals (transfers sent from this branch)
      prisma.transfer.count({
        where: {
          senderBranchId: session.branchId,
          status: "PENDING",
        },
      }),
    ]);

    const stats = {
      todaySales: todaySalesResult._sum.netAmount || 0,
      todayTransactions,
      lowStockItems,
      pendingTransfers,
      monthlySales: monthlySalesResult._sum.netAmount || 0,
      customerCount,
      pendingApprovals: pendingApprovalsCount,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error("Failed to fetch branch dashboard stats:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
