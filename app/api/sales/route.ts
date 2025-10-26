import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const salesDocumentSchema = z.object({
  documentType: z.enum(["DRAFT", "QUOTATION", "INVOICE", "CREDIT_NOTE"]),
  customerId: z.string(),
  items: z
    .array(
      z.object({
        itemId: z.string(),
        quantity: z.number().min(0),
        unitPrice: z.number().min(0),
        amount: z.number().min(0),
      })
    )
    .min(1),
  subtotal: z.number().min(0),
  vatAmount: z.number().min(0),
  total: z.number().min(0),
  remarks: z.string().optional(),
  refDocumentId: z.string().optional(), // For credit notes
});

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Allow admins and managing directors to proceed without a branch
    if (
      !session.branchId &&
      !["ADMIN", "MANAGING_DIRECTOR"].includes(session.role)
    ) {
      return NextResponse.json(
        { message: "User is not assigned to a branch" },
        { status: 400 }
      );
    }

    // For admins and managing directors without a branch, use the main warehouse
    const branchId =
      session.branchId ||
      (["ADMIN", "MANAGING_DIRECTOR"].includes(session.role)
        ? // Get the first branch (usually main warehouse) for admin users
          (
            await prisma.branch.findFirst({
              where: { name: { contains: "Warehouse", mode: "insensitive" } },
              select: { id: true },
            })
          )?.id
        : undefined);

    if (!branchId) {
      return NextResponse.json(
        { message: "No valid branch found for the operation" },
        { status: 400 }
      );
    }

    const body = await request.json();
    console.log("Request body:", body);
    let data;
    try {
      data = salesDocumentSchema.parse(body);
    } catch (e) {
      console.error("Validation error:", e);
      return NextResponse.json(
        {
          message: "Validation error",
          details: e instanceof z.ZodError ? e.format() : undefined,
        },
        { status: 400 }
      );
    }

    // Start a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Generate document number
      const sequence = await tx.documentSequence.upsert({
        where: {
          type_branchId: {
            type: data.documentType,
            branchId: branchId,
          },
        },
        create: {
          type: data.documentType,
          branchId: branchId,
          prefix: data.documentType,
          lastNumber: 1,
        },
        update: {
          lastNumber: {
            increment: 1,
          },
        },
      });

      // Generate document number based on type
      let documentNo;
      switch (data.documentType) {
        case "DRAFT":
          documentNo = `DRAFT-${sequence.lastNumber
            .toString()
            .padStart(4, "0")}`;
          break;
        case "QUOTATION":
          documentNo = `QUO-${sequence.lastNumber.toString().padStart(4, "0")}`;
          break;
        case "INVOICE":
          // Use cashier's initials
          const initials = session.name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase();
          documentNo = `${initials}-${sequence.lastNumber
            .toString()
            .padStart(4, "0")}`;
          break;
        case "CREDIT_NOTE":
          documentNo = `CRN-${sequence.lastNumber.toString().padStart(4, "0")}`;
          break;
      }

      // Create the sales document
      const salesDocument = await tx.salesDocument.create({
        data: {
          documentType: data.documentType,
          documentNo,
          customerId: data.customerId,
          branchId: session.branchId!,
          userId: session.sub,
          totalAmount: data.total,
          vatAmount: data.vatAmount,
          discountAmount: 0, // TODO: Implement discounts
          netAmount: data.total,
          remarks: data.remarks,
          refDocumentId: data.refDocumentId,
          status: data.documentType === "INVOICE" ? "POSTED" : "DRAFT",
          salesLines: {
            createMany: {
              data: data.items,
            },
          },
        },
      });

      // If this is an invoice, update stock balances
      if (data.documentType === "INVOICE") {
        for (const item of data.items) {
          // Check stock availability
          const stock = await tx.stockBalance.findUnique({
            where: {
              itemId_branchId: {
                itemId: item.itemId,
                branchId: session.branchId!,
              },
            },
          });

          if (!stock || stock.quantity < item.quantity) {
            throw new Error("Insufficient stock");
          }

          // Update stock balance
          await tx.stockBalance.update({
            where: {
              itemId_branchId: {
                itemId: item.itemId,
                branchId: session.branchId!,
              },
            },
            data: {
              quantity: {
                decrement: item.quantity,
              },
            },
          });

          // Create inventory journal entry
          await tx.inventoryJournal.create({
            data: {
              documentNo: documentNo,
              documentType: "SALE",
              itemId: item.itemId,
              branchId: session.branchId!,
              quantity: -item.quantity, // Negative for sales
              userId: session.sub,
            },
          });
        }
      }

      return salesDocument;
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to save sales document:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          message:
            error instanceof z.ZodError
              ? error.issues[0].message
              : "Invalid request data",
        },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
