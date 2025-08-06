import React, { useEffect, useState } from 'react';
import { FiCheck, FiX } from 'react-icons/fi';
import { IInventoryItem, ItemsModalProps } from '../../interfaces/InventoryItem';
import { useNavigate } from 'react-router-dom';


const ItemsModal: React.FC<ItemsModalProps> = ({
    items,
    selectedItems,
    loading,
    error,
    onAdd,
    onClose,
}) => {
    const [localSelectedItems, setLocalSelectedItems] = useState<IInventoryItem[]>([]);
    const [quantities, setQuantities] = useState<Record<number, number>>({});
    const navigate = useNavigate();

    useEffect(() => {
        setLocalSelectedItems(selectedItems);
        const initialQuantities: Record<number, number> = {};
        selectedItems.forEach(item => {
            initialQuantities[item.inventoryItemId] = item.quantity ?? 1;
        });
        setQuantities(initialQuantities);
    }, [selectedItems]);

    const toggleSelect = (item: IInventoryItem) => {
        const isSelected = localSelectedItems.some(i => i.inventoryItemId === item.inventoryItemId);
        if (isSelected) {
            setLocalSelectedItems(prev => prev.filter(i => i.inventoryItemId !== item.inventoryItemId));
            setQuantities(prev => {
                const { [item.inventoryItemId]: _, ...rest } = prev;
                return rest;
            });
        } else {
            setLocalSelectedItems(prev => [...prev, item]);
            setQuantities(prev => ({ ...prev, [item.inventoryItemId]: 1 }));
        }
    };

    const handleQuantityChange = (id: number, quantity: number) => {
        setQuantities(prev => ({ ...prev, [id]: quantity }));
    };

    const handleAddItems = () => {
        const itemsWithQuantities = localSelectedItems.map(item => ({
            item,
            quantity: quantities[item.inventoryItemId] || 1,
        }));
        onAdd(itemsWithQuantities);
    };

    return (
        <div className="modal-container">
            <div className="modal-content bg-light p-2">
                <div className="modal-header py-2 px-3 flex justify-between items-center">
                    <h2 className=''>Add Items</h2>
                    <div className="flex items-center gap-2">

                        <button className="icon-button" onClick={onClose} aria-label="Close">
                            <FiX size={24} />
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="loading">Loading items...</div>
                ) : error ? (
                    <div className="error">{error}</div>
                ) : (
                    <>
                        <div className="table-responsive">
                            <table className="items-grid-table">
                                <thead>
                                    <tr>
                                        <th>Select</th>
                                        <th>Name</th>
                                        <th>Type</th>
                                        <th>Weight (kg)</th>
                                        <th>Quantity</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map(item => {
                                        const isSelected = localSelectedItems.some(
                                            i => i.inventoryItemId === item.inventoryItemId
                                        );
                                        return (
                                            <tr key={item.inventoryItemId}>
                                                <td>
                                                    <button
                                                        className={`select-btn ${isSelected ? 'selected' : ''}`}
                                                        onClick={() => toggleSelect(item)}
                                                        aria-label={`Select ${item.itemName}`}
                                                    >
                                                        {isSelected ? <FiCheck size={16} /> : 'Select'}
                                                    </button>
                                                </td>
                                                <td>{item.itemName}</td>
                                                <td>{item.itemType}</td>
                                                <td>{item.weightKg?.toFixed(2) || 'N/A'}</td>
                                                <td>
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        value={quantities[item.inventoryItemId] || 1}
                                                        className="quantity-input"
                                                        onChange={(e) =>
                                                            handleQuantityChange(item.inventoryItemId, parseInt(e.target.value))
                                                        }
                                                        aria-label={`Quantity for ${item.itemName}`}
                                                    />
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <div className="modal-footer d-flex justify-content-end gap-2 py-2 ">
                            <button
                                className="add-items-btn"
                                onClick={() => {
                                    onClose();
                                    window.open('/inventoryItems/new', '_blank')
                                }}
                            >
                                + Add Inventory
                            </button>
                            <button
                                className="add-items-btn"
                                onClick={handleAddItems}
                                disabled={localSelectedItems.length === 0}
                                aria-label="Add selected items"
                            >
                                {selectedItems.length > 0
                                    ? 'Update Items'
                                    : `Add ${localSelectedItems.length} Item${localSelectedItems.length !== 1 ? 's' : ''}`}
                            </button>


                        </div>
                    </>
                )}
            </div>
        </div>

    );
};

export default ItemsModal;
