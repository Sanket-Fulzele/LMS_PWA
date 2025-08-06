import { IPickupItemDetails } from "./pickUpItems";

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
    volumeCm3?: number; // Computed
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


export interface ItemListSectionProps {
    items: IInventoryItem[];
    pickupItems: IPickupItemDetails[];
    onAddClick: () => void;
    onScanClick: () => void;
    onRemoveItem: (id: number) => void;
    calculateTotalWeight: () => number;
    onQuantityChange: (id: number, quantity: number) => void; 
}

export interface ItemsModalProps  {
    items: IInventoryItem[];
    selectedItems: IInventoryItem[];
    loading: boolean;
    error: string | null;
    onAdd: (items: { item: IInventoryItem; quantity: number }[]) => void;
    onClose: () => void;
};