import React, {
    forwardRef,
    useEffect,
    useImperativeHandle,
    useState
} from 'react';
import ItemListSection from './ItemListSection';
import BarcodeModal from './BarcodeModal';
import { APIs } from '../../services/HttpService';
import { IInventoryItem } from '../../interfaces/InventoryItem';
import ItemsModal from './ItemsModal';
import { IPickupItemDetails, mapInventoryToPickupItem, mapInventoryListToPickupItems, ItemsContainerProps } from '../../interfaces/pickUpItems';



export interface ItemsContainerHandle {
    getTotalWeight: () => number;
}

const ItemsContainer = forwardRef<ItemsContainerHandle, ItemsContainerProps>((props, ref) => {
    const [items, setItems] = useState<IInventoryItem[]>([]);
    const [availableItems, setAvailableItems] = useState<IInventoryItem[]>([]);
    const [showItemsModal, setShowItemsModal] = useState(false);
    const [showBarcodeModal, setShowBarcodeModal] = useState(false);
    const [itemsLoading, setItemsLoading] = useState(false);
    const [itemsError, setItemsError] = useState<string | null>(null);
    const [pickupItems, setPickupItems] = useState<IPickupItemDetails[]>([]);


    // Fetch inventory items when either modal opens
    useEffect(() => {
        const fetchInventoryItems = async () => {
            if (showItemsModal || showBarcodeModal) {
                try {
                    setItemsLoading(true);
                    setItemsError(null);
                    const response = await APIs.inventoryItems.getAll();
                    setAvailableItems(response);
                } catch (err) {
                    setItemsError(err instanceof Error ? err.message : 'Failed to load inventory items');
                } finally {
                    setItemsLoading(false);
                }
            }
        };

        fetchInventoryItems();
    }, [showItemsModal, showBarcodeModal]);

    // Notify parent on items update
    useEffect(() => {
        const totalWeight = calculateTotalWeight();
        props.onItemsChange(pickupItems, totalWeight);
    }, [pickupItems]);


    // const handleAddItem = (selected: { item: IInventoryItem; quantity: number }[]) => {
    //     const flattenedItems = selected.map((entry) => ({
    //         ...entry.item,
    //         quantity: entry.quantity,
    //     }));
    //     setItems((prev) => [...prev, ...flattenedItems]);
    //     setShowItemsModal(false);
    // };

    const handleAddItem = (selected: { item: IInventoryItem; quantity: number }[]) => {
        const newItems = selected.map(entry => ({
            ...entry.item,
            quantity: entry.quantity
        }));

        const updatedItems = dedupeItems([...items, ...newItems]);
        setItems(updatedItems);

        const mappedList = mapInventoryListToPickupItems(updatedItems, props.pickupId);
        setPickupItems(mappedList);
        setShowItemsModal(false);
    };

    const dedupeItems = (list: IInventoryItem[]): IInventoryItem[] => {
        const seen = new Map<number, IInventoryItem>();
        list.forEach(item => {
            if (item.inventoryItemId !== undefined && item.inventoryItemId !== null) {
                seen.set(item.inventoryItemId, item);
            }
        });
        return Array.from(seen.values());
    };


    // const handleAddScannedItems = (scannedItems: IInventoryItem[]) => {
    //     setItems((prev) => [...prev, ...scannedItems]);
    //     setShowBarcodeModal(false);
    // };

    const handleAddScannedItems = (scannedItems: IInventoryItem[]) => {
        setItems((prev) => [...prev, ...scannedItems]);
        setShowBarcodeModal(false);

        const mappedPickupItems = mapInventoryListToPickupItems(scannedItems, props.pickupId);
        setPickupItems((prev) => [...prev, ...mappedPickupItems]);
    };


    const handleRemoveItem = (id: number) => {
        setPickupItems((prev) => prev.filter((item) => item.inventoryItemId !== id));
        setItems((prev) => prev.filter((item) => item.inventoryItemId !== id));
    };


    // const calculateTotalWeight = (): number => {
    //     return items.reduce((total, item) => {
    //         const quantity = typeof item.quantity === 'number' ? item.quantity : 1;
    //         const weight = typeof item.weightKg === 'number' ? item.weightKg : 0;
    //         return total + quantity * weight;
    //     }, 0);
    // };

    const calculateTotalWeight = (): number => {
        return pickupItems.reduce((total, item) => {
            const quantity = typeof item.quantity === 'number' ? item.quantity : 1;
            const weight = typeof item.weightKg === 'number' ? item.weightKg : 0;
            return total + quantity * weight;
        }, 0);
    };


    // Expose imperative handle
    useImperativeHandle(ref, () => ({
        getTotalWeight: calculateTotalWeight,
    }));

    // const handleQuantityChange = (id: number, quantity: number) => {
    //     setItems((prev) =>
    //         prev.map((item) =>
    //             item.inventoryItemId === id ? { ...item, quantity } : item
    //         )
    //     );
    // };

    const handleQuantityChange = (id: number, quantity: number) => {
        setPickupItems((prev) =>
            prev.map((item) =>
                item.inventoryItemId === id ? { ...item, quantity } : item
            )
        );
        setItems((prev) =>
            prev.map((item) =>
                item.inventoryItemId === id ? { ...item, quantity } : item
            )
        );
    };



    return (
        <>
            <ItemListSection
                items={items}
                pickupItems={pickupItems}
                onAddClick={() => setShowItemsModal(true)}
                onScanClick={() => setShowBarcodeModal(true)}
                onRemoveItem={handleRemoveItem}
                calculateTotalWeight={calculateTotalWeight}
                onQuantityChange={handleQuantityChange}
            />

            {showItemsModal && (
                <ItemsModal
                    items={availableItems}
                    selectedItems={items}
                    loading={itemsLoading}
                    error={itemsError}
                    onAdd={handleAddItem}
                    onClose={() => setShowItemsModal(false)}
                />
            )}

            {showBarcodeModal && (
                <BarcodeModal
                    key={showBarcodeModal ? 'open' : 'closed'}
                    show={showBarcodeModal}
                    items={availableItems}
                    selectedItems={items}
                    onAdd={handleAddScannedItems}
                    onClose={() => setShowBarcodeModal(false)}
                />
            )}
        </>
    );
});

export default ItemsContainer;
