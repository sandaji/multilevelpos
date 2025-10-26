import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const document = await prisma.salesDocument.findUnique({
      where: { id: params.id },
      include: {
        customer: {
          select: {
            name: true,
            phone: true,
            address: true,
            kraPin: true,
          },
        },
        salesLines: {
          include: {
            item: {
              select: {
                itemCode: true,
                description: true,
              },
            },
          },
        },
      },
    });

    if (!document) {
      return NextResponse.json(
        { message: "Document not found" },
        { status: 404 }
      );
    }

    // Check if user has access to this document
    if (session.role !== "ADMIN" && session.role !== "MANAGING_DIRECTOR") {
      if (session.branchId !== document.branchId) {
        return NextResponse.json(
          { message: "You don't have access to this document" },
          { status: 403 }
        );
      }
    }

    return NextResponse.json(document);
  } catch (error) {
    console.error("Failed to fetch sales document:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
