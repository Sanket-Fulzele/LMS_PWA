import { IAddress } from "./Address";


export interface SupplierDocument {
  id: string;
  name: string;
  size: number;
  type: string;
  progress?: number;
  status?: 'uploading' | 'completed' | 'error';
}

export interface ISupplier {
  supplierId: number;
  supplierName?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  gstin?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  supplierAddressId: number;
  pickUpAddressId: number;
  deliverAddressId: number;
  pickUpAddress?: IAddress;
  deliverAddress?: IAddress;
}

export interface Supplier {
  profileImage: string | null;
  billingAddress: {
    street?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
  pickingAddress: {
    street?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
  deliveryAddress: {
    street?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
  documents: SupplierDocument[];
  supplierId: number;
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
}


export interface SupplierDetailsDTO {
  deliveryContactPhone: string;
  requestedPickupDate: string;
  requestedTimeSlot: string;
  deliveryEstimate: string;
  deliveryContactName: string;
  documents?: boolean;
  profilePictureUrl?: any;
  supplierId: number;
  userId?: number;
  supplierName?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  gstin?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  primaryAddressId: number;
  supplierAddressId: number;
  pickUpAddressId: number;
  deliverAddressId: number;
  primaryAddress?: IAddress;
  supplierAddress?: IAddress;
  billingAddress?: IAddress;
  pickUpAddress?: IAddress;
  deliverAddress?: IAddress;
}

export interface IInventoryItem {
  inventoryItemId: number;
  supplierId?: number;
  itemName: string;
  itemDescription: string;
  quantity: number;
  weightKg?: number;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
  volumeCm3?: number;
  itemType?: string;
  natureOfGoods?: string;
  declaredValue?: number;
  specialInstructions?: string;
  createdAt: Date;
  updatedAt?: Date | null;
}

export interface InventoryItemFormProps {
  initialData?: IInventoryItem;
  onSuccess?: (item: IInventoryItem) => void;
  onCancel?: () => void;
}