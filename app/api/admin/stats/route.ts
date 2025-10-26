// app/api/admin/stats/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const [
      totalBranches,
      totalUsers,
      totalCustomers,
      activeBranches,
      todaySales,
      lowStockItems,
      pendingTransfers,
    ] = await Promise.all([
      prisma.branch.count(),
      prisma.user.count(),
      prisma.customer.count(),
      prisma.branch.count({
        where: { users: { some: {} } },
      }),
      prisma.salesDocument.aggregate({
        where: {
          documentType: "INVOICE",
          createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        },
        _sum: { netAmount: true },
      }),
      prisma.stockBalance.count({ where: { quantity: { lt: 10 } } }),
      prisma.transfer.count({ where: { status: "PENDING" } }),
    ]);

    return NextResponse.json({
      totalBranches,
      activeBranches,
      totalUsers,
      totalCustomers,
      todaySales: todaySales._sum.netAmount ?? 0,
      lowStockItems,
      pendingTransfers,
    });
  } catch (error) {
    console.error("Failed to fetch dashboard stats:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
