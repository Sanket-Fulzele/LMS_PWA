export interface IInvoice {
  invoiceId: number;
  pickupId: number;
  invoiceNumber: string;
  invoiceDate: string;           // ISO string (e.g., "2025-08-03")
  dueDate?: string | null;
  amount: number;
  taxAmount?: number | null;
  totalAmountDue: number;
  currency?: string | null;
  status?: string | null;
  paymentStatus?: string | null;
  paymentReceivedDate?: string | null;
  createdAt?: string | null;
  createdBy?: number | null;
  updatedAt?: string | null;
  invoiceFilePath?: string | null;
}
