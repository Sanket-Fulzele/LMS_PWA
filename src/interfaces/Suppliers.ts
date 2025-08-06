export interface Suppliers {
  supplierId: number;
  supplierName: string;
  phone: string;
  licenseNumber: string;
  vehicleNumber: string;
}
export interface SuppliersDetailsDTO {
    supplierId: number;
    supplierName?: string;
    phone?: string;
    licenseNumber?: string;
    vehicleNumber?: string;
}