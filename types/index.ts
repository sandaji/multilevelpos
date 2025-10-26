import { Role } from "@/lib/auth";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  branchId?: string;
}

export interface Branch {
  id: string;
  name: string;
  location: string;
  phone: string;
  email?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  kraPin?: string;
  email?: string;
  contactPerson?: string;
}

export interface Item {
  id: string;
  itemCode: string;
  description: string;
  unit: string;
  sellingPrice: number;
  costPrice: number;
}

export interface StockBalance {
  id: string;
  itemId: string;
  branchId: string;
  quantity: number;
  reserved: number;
  item?: Item;
}

export interface SalesLine {
  id?: string;
  itemId: string;
  item?: Item;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface SalesDocument {
  id?: string;
  documentType: "DRAFT" | "QUOTATION" | "INVOICE" | "CREDIT_NOTE";
  documentNo: string;
  customerId: string;
  customer?: Customer;
  branchId: string;
  branch?: Branch;
  userId: string;
  user?: User;
  totalAmount: number;
  vatAmount: number;
  discountAmount: number;
  netAmount: number;
  remarks?: string;
  status: string;
  refDocumentId?: string;
  refDocument?: SalesDocument;
  salesLines: SalesLine[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Transfer {
  id?: string;
  transferNo: string;
  senderBranchId: string;
  receiverBranchId: string;
  driverName: string;
  vehicleRef: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdById: string;
  approvedById?: string;
  rejectReason?: string;
  transferLines: TransferLine[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TransferLine {
  id?: string;
  itemId: string;
  item?: Item;
  quantity: number;
  receivedQty?: number;
  variance?: number;
  reason?: string;
}

export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
