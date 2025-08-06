import React from 'react';
import { FiPlus, FiX } from 'react-icons/fi';
import { BsUpcScan } from 'react-icons/bs';
import { ItemListSectionProps } from '../../interfaces/InventoryItem';

const ItemListSection: React.FC<ItemListSectionProps> = ({
    items,
    pickupItems,
    onAddClick,
    onScanClick,
    onRemoveItem,
    calculateTotalWeight,
    onQuantityChange
}) => {
    return (
        <section className="items-list card">
            <div className="section-header">
                <h2 className="section-title">Items List</h2>
                <div className="d-flex gap-2">
                    <button
                        className="edit-button"
                        onClick={onScanClick}
                        aria-label="Scan Barcode"
                    >
                        <BsUpcScan size={16} /> Scan Barcode
                    </button>
                    <button
                        className="primary-button"
                        onClick={onAddClick}
                        aria-label="Add items"
                    >
                        <FiPlus size={16} /> {pickupItems.length > 0 ? 'Edit Items' : 'Add Items'}
                    </button>
                </div>
            </div>

            {pickupItems.length === 0 ? (
                <div className="empty-state">
                    <p>No items added yet</p>
                    <button
                        className="outline-button"
                        onClick={onAddClick}
                        aria-label="Add first item"
                    >
                        <FiPlus size={16} /> Add Your First Item
                    </button>
                </div>
            ) : (
                <div className="items-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Type</th>
                                <th>Quantity</th>
                                <th>Weight (kg)</th>
                                <th>Total Weight (kg)</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {pickupItems
                                .filter((item) => item.inventoryItemId !== null && item.inventoryItemId !== undefined)
                                .map((item) => (
                                    <tr key={item.inventoryItemId}>
                                        <td>{item.itemName}</td>
                                        <td>{item.itemType}</td>
                                        {/* <td>{item.quantity}</td> */}
                                        <td>
                                            <input
                                                type="number"
                                                min="1"
                                                value={item.quantity || 1}
                                                className="quantity-input"
                                                onChange={(e) =>
                                                    onQuantityChange(item.inventoryItemId!, parseInt(e.target.value))
                                                }
                                                aria-label={`Quantity for ${item.itemName}`}
                                            />
                                        </td>

                                        <td>{item.weightKg?.toFixed(2) || 'N/A'}</td>
                                        <td>
                                            {((item.quantity || 1) * (item.weightKg || 0)).toFixed(2)}
                                        </td>
                                        <td>
                                            <button
                                                className="icon-button danger"
                                                onClick={() => onRemoveItem(item.inventoryItemId!)}
                                                aria-label={`Remove ${item.itemName}`}
                                            >
                                                <FiX size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colSpan={4} className="total-label">
                                    <strong>Total Weight</strong>
                                </td>
                                <td colSpan={2} className="total-amount">
                                    <strong>{calculateTotalWeight().toFixed(2)} kg</strong>
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            )}
        </section>
    );
};

export default ItemListSection;
