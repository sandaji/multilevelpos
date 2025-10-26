// app/api/branch/dashboard/activity/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth/helpers'
import {prisma} from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!user.branchId) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    // Get recent sales for the branch
    const recentSales = await prisma.salesDocument.findMany({
      where: {
        branchId: user.branchId,
        documentType: 'INVOICE',
        status: 'COMPLETED'
      },
      include: {
        user: { 
          select: { 
            name: true 
          } 
        },
        customer: { 
          select: { 
            name: true 
          } 
        }
      },
      orderBy: { 
        createdAt: 'desc' 
      },
      take: 10
    })

    // Get recent transfers for the branch
    const recentTransfers = await prisma.transfer.findMany({
      where: {
        OR: [
          { senderBranchId: user.branchId },
          { receiverBranchId: user.branchId }
        ]
      },
      include: {
        createdBy: { 
          select: { 
            name: true 
          } 
        },
        senderBranch: {
          select: {
            name: true
          }
        },
        receiverBranch: {
          select: {
            name: true
          }
        }
      },
      orderBy: { 
        createdAt: 'desc' 
      },
      take: 5
    })

    // Transform sales to activity format
    const salesActivities = recentSales.map(sale => ({
      id: sale.id,
      type: 'sale' as const,
      description: `Sale ${sale.documentNo} to ${sale.customer?.name || 'Walk-in Customer'}`,
      timestamp: sale.createdAt.toISOString(),
      user: sale.user.name,
      amount: Number(sale.netAmount)
    }))

    // Transform transfers to activity format
    const transferActivities = recentTransfers.map(transfer => ({
      id: transfer.id,
      type: 'transfer' as const,
      description: `Transfer ${transfer.transferNo} ${transfer.senderBranchId === user.branchId ? 'to' : 'from'} ${transfer.senderBranchId === user.branchId ? transfer.receiverBranch.name : transfer.senderBranch.name}`,
      timestamp: transfer.createdAt.toISOString(),
      user: transfer.createdBy.name
    }))

    // Combine and sort activities
    const activities = [...salesActivities, ...transferActivities]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10)

    return NextResponse.json(activities)
  } catch (error) {
    console.error('Dashboard activity error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}