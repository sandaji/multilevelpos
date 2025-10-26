
You are an expert full-stack developer building a multi-branch, role-based Point of Sale (POS) system for a large organization in Kenya. The system must support inventory management, inter-branch stock transfers, customer management, sales workflows, and regulatory compliance (e.g., KRA PIN). Use the following stack:

Frontend: Next.js 14 (App Router), TypeScript, Tailwind CSS, next-themes (for dark/light mode), react-icons, and shadcn/ui components
Backend: Node.js with Express (or NestJS if preferred)
Database: PostgreSQL
ORM: Prisma
Authentication: JWT + role-based access control (RBAC)
🎯 Core Requirements
1. User Roles & Permissions (RBAC)
Managing Director: Full access to all branches, reports, users, inventory
Branch Manager: Access only to their assigned branch (sales, inventory, staff)
HR: Access only to employee data (not sales or inventory)
Accountant: View financial reports, sales summaries, but cannot create sales
Cashier: Create drafts, quotations, and invoices; process sales; view limited inventory
Admin: Manage users, roles, branches, system settings
Enforce data isolation by branch at the API and database level.

2. Sales Document Workflow
Support four document types:

Draft: Temporary cart (non-binding, no stock deduction) → number: DRAFT-1001
Quotation: Price proposal → number: QUO-2001
Invoice: Final sale → number: [CASHIER_INITIALS]-001 (e.g., JK-001), deducts stock, triggers receipt
Credit Note: Return against an invoice → number: CRN-3001, must reference a valid invoice, increases stock
All numbers must be unique and auto-incremented using a document_sequences table.

3. Customer Management
Store:

Name (required)
Phone (required)
Contact Person (optional)
Address/Location (required)
KRA PIN (optional)
Email (optional)
Allow search by name, phone, or KRA PIN in the sales screen (triggered by F1).

4. Inventory & Stock
Each item has: item_code (unique), description, unit, selling_price, cost_price
Stock is tracked per branch (e.g., Warehouse: 100, Westlands: 20)
Use a stock_balances table: (item_id, branch_id, quantity)
5. Inter-Branch Transfer Workflow
Sender (e.g., Warehouse) creates a transfer request:
Select items, quantities, driver name, vehicle ref
System reserves stock and sends alert to receiver
Receiver (e.g., Westlands) can:
Accept all → stock moves, journal updated
Accept partially → log variance + reason
Reject → stock released
All actions logged in an inventory_journal (like a sales journal)
6. PDF Export (LUNATECH Style)
Generate PDFs that exactly match the attached LUNATECH.PDF format:

Clean, black-and-white, A4
Header: company name, address, contact, PIN
Customer section with KRA PIN (if provided)
Item table with: S.NO, CODE, DESCRIPTION, QUANTITY (with unit), PRICE, AMOUNT
Totals: Subtotal, Discount, VAT, Grand Total
Amount in words (e.g., “FOUR THOUSAND EIGHT HUNDRED SIXTY ONLY”)
Bank details, terms, prepared by (initials + timestamp)
Use WeasyPrint (via Python microservice) or Puppeteer (Node.js) for PDF generation.

7. UI/UX Requirements
Replicate the desktop-style POS interface from the LUNATECH screenshot:
Top menu: Master Data | Transactions | Close/Open/Cancel
Customer [F1], Counter [F2], Add Item [F3], Delete [F4]
Editable item grid with real-time total calculation
Payment mode, remarks, notes
Status bar: “PREPARED”, user initials, timestamp
Use shadcn/ui for all components (Button, Input, Table, Dialog, etc.)
Support keyboard shortcuts (F1–F4, Ctrl+S, Esc)
Dark/light mode via next-themes
🗃️ Database Schema (Prisma)
Generate a schema.prisma file with:

User, Branch, Customer, Item, StockBalance
SalesDocument (with documentType: Draft/Quotation/Invoice/CreditNote)
SalesLine, Transfer, TransferLine, InventoryJournal
DocumentSequence for numbering
Proper relations, unique constraints, and indexes
🚀 Deliverables
Prisma schema (schema.prisma)
Next.js frontend:
Sales transaction page (with item grid, totals, F1 customer lookup)
Customer management form
Transfer request & approval screens
PDF preview/download button
Node.js backend APIs:
Auth (login, RBAC middleware)
CRUD for customers, items, branches
Create/save/convert sales documents
Initiate/accept/reject transfers
Generate PDF (via endpoint /api/pdf/quotation/:id)
PDF template (HTML + CSS) matching LUNATECH.PDF exactly
Prioritize data integrity, concurrency safety (e.g., SELECT FOR UPDATE for stock), and auditability.


Here is my folder structure:

my-pos-app/
├── app/
│   ├── (auth)/                 # Public (unauthenticated) pages
│   │   ├── layout.tsx          # Auth layout (no navbar/sidebar)
│   │   ├── login/
│   │   │   └── page.tsx        # /login page
│   │   └── register/
│   │       └── page.tsx        # /register page
│   ├── (protected)/            # Protected pages (require auth)
│   │   ├── layout.tsx          # Protected layout (with Navbar/Sidebar)
│   │   ├── navbar.tsx          # Navbar component (client-side)
│   │   ├── sidebar.tsx         # Sidebar component (client-side)
│   │   ├── sales/
│   │   │   ├── page.tsx        # /sales page
│   │   │   └── components/     # Sales-specific UI components
│   │   ├── inventory/
│   │   │   ├── page.tsx        # /inventory page
│   │   │   └── components/
│   │   ├── customers/
│   │   │   ├── page.tsx        # /customers page
│   │   │   └── components/
│   │   ├── reports/
│   │   │   └── page.tsx        # /reports page
│   │   └── settings/
│   │       └── page.tsx        # /settings page
│   ├── api/                    # API route handlers (backend)
│   │   ├── sales/
│   │   │   └── route.ts        # /api/sales
│   │   ├── transfers/
│   │   │   └── route.ts        # /api/transfers
│   │   ├── customers/
│   │   │   └── route.ts        # /api/customers
│   │   └── pdf/
│   │       └── quotation/
│   │           └── [id]/
│   │               └── route.ts  # /api/pdf/quotation/[id] (generate PDF)
│   ├── providers.tsx         # Context providers (theme, auth, React Query):contentReference[oaicite:9]{index=9}
│   ├── layout.tsx            # Root HTML layout (wraps <html><body>)
│   └── page.tsx              # Root landing page (public)
├── lib/
│   └── api.ts                # Shared API client / HTTP helpers
├── types/                    # Shared TypeScript types/interfaces
├── utils/
│   ├── constants.ts          # App-wide constants (e.g. roles, configs)
│   └── formatting.ts         # Utility functions (e.g. date formatters)
├── hooks/
│   └── useKeyboardShortcuts.tsx  # Client-only hook for keyboard shortcuts
├── public/                   # Static assets (images, icons, etc.)
│   └── icon.svg
└── ... (next.config.js, etc.)


    "": "^7.65.0",
    "": "^2.6.0",
    "react-icons": "^5.5.0",
    "tailwind-merge": "^3.3.1",
    "": "^4.1.12"
     "": "^0.4.6",
       "": "^4.1.0",
    "jose": "^6.1.0",
    "lucide-react": "^0.546.0",
        "@radix-ui/react-dialog": "^1.1.15",
    "@radix-ui/react-dropdown-menu": "^2.1.16",
    "bcryptjs": "^2.4.3",
    "@radix-ui/react-icons": "^1.3.2",
    "@radix-ui/react-label": "^2.1.7",
    "@radix-ui/react-select": "^2.2.6",
    "@radix-ui/react-slot": "^1.2.3",
    "@radix-ui/react-toast": "^1.2.15",
    "@tanstack/react-query": "^5.90.5",
    
    "@hookform/resolvers": "^5.2.2",
     "": "^1.12.2",
     
    "react-hook-form": "^7.65.0",
    "react-hot-toast": "^2.6.0",
    "react-icons": "^5.5.0",
    "tailwind-merge": "^3.3.1",
    "zod": "^4.1.12"
    
    "puppeteer": "^24.25.0",
















































    