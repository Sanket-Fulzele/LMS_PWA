import { IInventoryItem } from "./InventoryItem";

export interface IPickupItemBasics {
  pickupItemId?: number;
  inventoryItemId: number;
  quantity: number;
}

export interface IPickupItemDetails {
  pickupItemId?: number | null;
  pickupId: number;
  inventoryItemId?: number | null;
  pickupItemStatusId?: number | null;
  pickupItemStatusName: string;
  itemName: string;
  itemDescription: string;
  quantity: number;
  weightKg?: number | null;
  lengthCm?: number | null;
  widthCm?: number | null;
  heightCm?: number | null;
  volumeCm3?: number | null;
  itemType?: string | null;
  natureOfGoods?: string | null;
  declaredValue?: number | null;
  specialInstructions?: string | null;
  createdAt: string; // Use `Date` if you'll parse it into a Date object
  updatedAt?: string | null;
  imagePaths?: string[]; // URLs or paths to images
}

export function getValidInventoryItemIds(items: IPickupItemDetails[]): number[] {
  return items
    .filter(item => item.inventoryItemId !== null && item.inventoryItemId !== undefined)
    .map(item => item.inventoryItemId as number);
}

export function getValidInventoryItems(
  items: IPickupItemDetails[]
): { inventoryItemId: number; quantity: number }[] {
  return items
    .filter(item => item.inventoryItemId !== null && item.inventoryItemId !== undefined)
    .map(item => ({
      inventoryItemId: item.inventoryItemId as number,
      quantity: item.quantity
    }));
}

export enum EPickupItemStatus {
  Pending = 1,
  Picked = 2,
  InTransit = 3,
  Delivered = 4,
  Cancelled = 5,
  Failed = 6
}

export const PickupItemStatusLabels: Record<EPickupItemStatus, string> = {
  [EPickupItemStatus.Pending]: 'Pending',
  [EPickupItemStatus.Picked]: 'Picked',
  [EPickupItemStatus.InTransit]: 'In Transit',
  [EPickupItemStatus.Delivered]: 'Delivered',
  [EPickupItemStatus.Cancelled]: 'Cancelled',
  [EPickupItemStatus.Failed]: 'Failed',
};
export const getPickupItemStatusLabel = (statusId: number): string => {
  return PickupItemStatusLabels[statusId as EPickupItemStatus] ?? 'Unknown';
};

export const getPickupItemStatusByPickupTypeId = (pickupTypeId: number): number[] => {
  if (pickupTypeId === 1) {
    return [
      EPickupItemStatus.Picked,
      EPickupItemStatus.Cancelled,
      EPickupItemStatus.Failed,
    ];
  } else if (pickupTypeId === 2) {
    return [
      EPickupItemStatus.Delivered,
      EPickupItemStatus.Cancelled,
      EPickupItemStatus.Failed,
    ];
  } else {
    return [];
  }
};

export interface IPickupItemChangeStatusRequest {
  pickupItemId: number;
  pickupItemStatusId: number;
  pickupTypeId: number;
  comment?: string;
  images?: File[];                          // corresponds to IFormFileCollection
  imageCodes?: string[];                          // corresponds to base 64 string
  imagePaths?: string[];                    // image URLs or paths returned after upload
}

export function mapInventoryToPickupItem(
  inventory: IInventoryItem,
  pickupId: number
): IPickupItemDetails {
  return {
    pickupItemId: null,
    pickupId,
    inventoryItemId: inventory.inventoryItemId,
    pickupItemStatusId: null,
    pickupItemStatusName: "Pending", // default status
    itemName: inventory.itemName,
    itemDescription: inventory.itemDescription,
    quantity: inventory.quantity,
    weightKg: inventory.weightKg ?? null,
    lengthCm: inventory.lengthCm ?? null,
    widthCm: inventory.widthCm ?? null,
    heightCm: inventory.heightCm ?? null,
    volumeCm3: inventory.volumeCm3 ?? null,
    itemType: inventory.itemType ?? null,
    natureOfGoods: inventory.natureOfGoods ?? null,
    declaredValue: inventory.declaredValue ?? null,
    specialInstructions: inventory.specialInstructions ?? null,
    createdAt: new Date().toISOString(),
    updatedAt: null
  };
}


export function mapInventoryListToPickupItems(
  inventoryList: IInventoryItem[],
  pickupId: number
): IPickupItemDetails[] {
  return inventoryList.map(inv => mapInventoryToPickupItem(inv, pickupId));
}

export interface ItemsContainerProps {
  onItemsChange: (items: IPickupItemDetails[], totalWeight: number) => void;
  pickupId: number;
}


const inventoryItems: IInventoryItem[] = [
  {
    inventoryItemId: 101,
    itemName: "Carton Box",
    itemDescription: "Large cardboard carton",
    quantity: 5,
    weightKg: 10,
    lengthCm: 50,
    widthCm: 40,
    heightCm: 30,
    volumeCm3: 60000,
    itemType: "Box",
    natureOfGoods: "Fragile",
    declaredValue: 2000,
    specialInstructions: "Handle with care",
    createdAt: new Date(),
    updatedAt: null
  }
];

// const pickupId = 1;
// const pickupItems = mapInventoryListToPickupItems(inventoryItems, pickupId);

// console.log(pickupItems);
export function getSelectedInventoryItems(
  items: IInventoryItem[],
  selectedItems: IPickupItemBasics[]
): IInventoryItem[] {
  return items.filter(item =>
    selectedItems.some(si =>
      (si.pickupItemId && si.pickupItemId > 0) // has a valid pickupItemId
        ? false // ignore items already picked
        : si.inventoryItemId === item.inventoryItemId // fallback check
    )
  );
}

export function mapToPickupItemBasics(
  items: IPickupItemDetails[]
): IPickupItemBasics[] {
  return items
    .filter(item => item.inventoryItemId !== null && item.inventoryItemId !== undefined)
    .map(item => ({
      pickupItemId: item.pickupItemId ?? undefined,
      inventoryItemId: item.inventoryItemId as number,
      quantity: item.quantity
    }));
}

export function updateItemQuantities(
  items: IPickupItemDetails[],
  existingItems: IPickupItemBasics[]
): IPickupItemDetails[] {
  return items.map(item => {
    const match = existingItems.find(
      ei => ei.pickupItemId !== undefined && ei.pickupItemId === item.pickupItemId
    );
    return match ? { ...item, quantity: match.quantity } : item;
  });
}
export function toPickupItemBasics(item: IInventoryItem): IPickupItemBasics {
  return {
    pickupItemId: undefined, // new item, no pickup record yet
    inventoryItemId: item.inventoryItemId,
    quantity: item.quantity
  };
}

  // onAdd: (newItems: IInventoryItem[], existingItems: IPickupItemBasics[]) => void;
