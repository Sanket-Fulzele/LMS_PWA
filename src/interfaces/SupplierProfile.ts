// src/interfaces/SupplierProfile.ts

export interface SupplierAddressProfile {
  addressProfileId?: number;
  supplierProfileId?: number;
  addressType: "Billing" | "Picking" | "Delivery";
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface SupplierDocumentProfile {
  documentProfileId?: number;
  supplierProfileId?: number;
  fileName: string;
  fileType: string;
  fileData: string | null; // Base64 string for frontend
  uploadedAt?: string;
}

export interface SupplierProfile {
  supplierProfileId: number;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isActive: boolean;
  profileImage: string | null; // base64 string for React
  addresses: SupplierAddressProfile[];
  documents: SupplierDocumentProfile[];
}
