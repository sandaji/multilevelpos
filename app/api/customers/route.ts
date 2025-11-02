import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { z } from "zod";

const customerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(1, "Phone is required"),
  address: z.string().min(1, "Address is required"),
  kraPin: z.string().nullable().optional(),
  email: z.string().email("Invalid email").nullable().optional(),
  contactPerson: z.string().nullable().optional(),
});

// GET all customers
export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const customers = await prisma.customer.findMany({
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json(customers);
  } catch (error) {
    console.error("Failed to fetch customers:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST create customer
export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const json = await request.json();
    const result = customerSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { message: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const data = result.data;

    // Check if customer with same phone already exists
    const existingCustomer = await prisma.customer.findFirst({
      where: {
        phone: data.phone,
      },
    });

    if (existingCustomer) {
      return NextResponse.json(
        { message: "Customer with this phone number already exists" },
        { status: 400 }
      );
    }

    const customer = await prisma.customer.create({
      data: {
        name: data.name,
        phone: data.phone,
        address: data.address,
        kraPin: data.kraPin || null,
        email: data.email || null,
        contactPerson: data.contactPerson || null,
      },
    });

    return NextResponse.json(customer);
  } catch (error) {
    console.error("Failed to create customer:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
