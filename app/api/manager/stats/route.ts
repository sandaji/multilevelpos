// app/api/branch/dashboard/stats/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth/helpers'
import {prisma} from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (user.role !== 'BRANCH_MANAGER' || !user.branchId) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)

    // Get all stats in parallel
    const [
      todaySales,
      todayTransactions,
      lowStockItems,
      pendingTransfers,
      monthlySales,
      customerCount,
      pendingApprovals
    ] = await Promise.all([
      // Today's sales (INVOICE documents only)
      prisma.salesDocument.aggregate({
        where: {
          branchId: user.branchId,
          documentType: 'INVOICE',
          status: 'COMPLETED',
          createdAt: { 
            gte: today, 
            lt: tomorrow 
          }
        },
        _sum: { 
          netAmount: true 
        }
      }),

      // Today's transactions count
      prisma.salesDocument.count({
        where: {
          branchId: user.branchId,
          documentType: 'INVOICE',
          status: 'COMPLETED',
          createdAt: { 
            gte: today, 
            lt: tomorrow 
          }
        }
      }),

      // Low stock items (quantity < 10)
      prisma.stockBalance.count({
        where: {
          branchId: user.branchId,
          quantity: { 
            lt: 10 
          }
        }
      }),

      // Pending transfers (both sent and received)
      prisma.transfer.count({
        where: {
          OR: [
            { senderBranchId: user.branchId, status: 'PENDING' },
            { receiverBranchId: user.branchId, status: 'PENDING' }
          ]
        }
      }),

      // Monthly sales
      prisma.salesDocument.aggregate({
        where: {
          branchId: user.branchId,
          documentType: 'INVOICE',
          status: 'COMPLETED',
          createdAt: { 
            gte: monthStart 
          }
        },
        _sum: { 
          netAmount: true 
        }
      }),

      // Customer count (customers who have purchased from this branch)
      prisma.customer.count({
        where: {
          salesDocuments: {
            some: { 
              branchId: user.branchId 
            }
          }
        }
      }),

      // Pending approvals (transfers to this branch)
      prisma.transfer.count({
        where: {
          receiverBranchId: user.branchId,
          status: 'PENDING'
        }
      })
    ])

    const stats = {
      todaySales: Number(todaySales._sum.netAmount) || 0,
      todayTransactions,
      lowStockItems,
      pendingTransfers,
      monthlySales: Number(monthlySales._sum.netAmount) || 0,
      customerCount,
      pendingApprovals
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Dashboard stats error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}