import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.salesLine.deleteMany();
  await prisma.salesDocument.deleteMany();
  await prisma.transferLine.deleteMany();
  await prisma.transfer.deleteMany();
  await prisma.stockBalance.deleteMany();
  await prisma.item.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();
  await prisma.branch.deleteMany();
  await prisma.documentSequence.deleteMany();

  // Create branches
  const warehouse = await prisma.branch.create({
    data: {
      name: "Main Warehouse",
      location: "Industrial Area",
      phone: "+254 722 111 000",
      email: "warehouse@lunatech.co.ke",
    },
  });

  const westlands = await prisma.branch.create({
    data: {
      name: "Westlands Branch",
      location: "Westlands, Nairobi",
      phone: "+254 722 111 001",
      email: "westlands@lunatech.co.ke",
    },
  });

  // Create users
  const hashedPassword = await bcrypt.hash("password123", 10);

  const managingDirector = await prisma.user.create({
    data: {
      email: "md@lunatech.co.ke",
      name: "John Doe",
      password: hashedPassword,
      role: "MANAGING_DIRECTOR",
      branchId: warehouse.id,
    },
    
  });

    const managingDirector2 = await prisma.user.create({
    data: {
      email: "md2@lunatech.co.ke",
      name: "Ijamy Vincent",
      password: hashedPassword,
      role: "MANAGING_DIRECTOR",
      branchId: westlands.id,
    },
    
  });

  const branchManager = await prisma.user.create({
    data: {
      email: "manager@lunatech.co.ke",
      name: "Jane Smith",
      password: hashedPassword,
      role: "BRANCH_MANAGER",
      branchId: westlands.id,
    },
  });

  const cashier = await prisma.user.create({
    data: {
      email: "cashier@lunatech.co.ke",
      name: "Bob Wilson",
      password: hashedPassword,
      role: "CASHIER",
      branchId: westlands.id,
    },
  });

  // Create customers
  const customer1 = await prisma.customer.create({
    data: {
      name: "ABC Company Ltd",
      phone: "+254 722 222 000",
      address: "Karen, Nairobi",
      kraPin: "P051234567Q",
      email: "accounts@abc.co.ke",
      contactPerson: "Alice Johnson",
    },
  });

  const customer2 = await prisma.customer.create({
    data: {
      name: "XYZ Enterprises",
      phone: "+254 722 222 001",
      address: "Kilimani, Nairobi",
      kraPin: "P051234568R",
      email: "info@xyz.co.ke",
      contactPerson: "Bob Martin",
    },
  });

  // Create items
  const items = await Promise.all([
    prisma.item.create({
      data: {
        itemCode: "LAP-001",
        description: "Dell Latitude 5420",
        unit: "PCS",
        sellingPrice: 120000,
        costPrice: 95000,
      },
    }),
    prisma.item.create({
      data: {
        itemCode: "LAP-002",
        description: "HP Elitebook 840",
        unit: "PCS",
        sellingPrice: 115000,
        costPrice: 92000,
      },
    }),
    prisma.item.create({
      data: {
        itemCode: "DSK-001",
        description: "Dell OptiPlex 7090",
        unit: "PCS",
        sellingPrice: 85000,
        costPrice: 65000,
      },
    }),
  ]);

  // Create stock balances
  for (const item of items) {
    await prisma.stockBalance.create({
      data: {
        itemId: item.id,
        branchId: warehouse.id,
        quantity: 50,
      },
    });

    await prisma.stockBalance.create({
      data: {
        itemId: item.id,
        branchId: westlands.id,
        quantity: 10,
      },
    });
  }

  // Create document sequences
  const documentTypes = ["DRAFT", "QUOTATION", "INVOICE", "CREDIT_NOTE"];
  for (const type of documentTypes) {
    await prisma.documentSequence.create({
      data: {
        type,
        prefix: type === "INVOICE" ? "INV" : type,
        lastNumber: 0,
      },
    });
  }

  console.log("Seed data created successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
