export enum EAddressType {
  Billing = 1,
  Picking = 2,
  Delivery = 3,
  Primary = 4, // Added for primary address
}

export const EAddressTypeLabels: Record<EAddressType, string> = {
  [EAddressType.Primary]: 'Primary',
  [EAddressType.Billing]: 'Billing',
  [EAddressType.Picking]: 'Picking',
  [EAddressType.Delivery]: 'Delivery',
};

export const getAddressTypeLabel = (typeId: number): string => {
  return EAddressTypeLabels[typeId as EAddressType] ?? 'Unknown';
};

export interface IAddress {
  addressId: number;
  addressTypeId?: number | null;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  state: string;
  pincode: string;
  country?: string;
  latitude?: number | null;
  longitude?: number | null;
  landmark?: string | null;
  createdAt?: string;
  updatedAt?: string | null;
}


export const formatAddress = (addr?: IAddress | null) =>
  [addr?.addressLine1, addr?.city, addr?.state, addr?.country]
    .filter(Boolean)
    .join(", ");
