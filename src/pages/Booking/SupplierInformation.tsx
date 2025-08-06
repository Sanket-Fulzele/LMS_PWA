import React, { useState, useEffect, useRef } from 'react';
import {
    FiEdit,
    FiPlus,
    FiX,
    FiChevronDown,
    FiMapPin,
    FiPhone,
    FiMail,
    FiUser,
    FiClock,
    FiCalendar,
    FiSave,
    FiCheck
} from 'react-icons/fi';
import { BsUpcScan } from 'react-icons/bs';
import { APIs } from '../../services/HttpService';
import { IAddress } from '../../interfaces/Address';
import './SupplierInformation.css';
import { IInventoryItem } from '../../interfaces/InventoryItem';
import { SupplierDetailsDTO } from '../../interfaces/Supplier';
import { useNavigate } from 'react-router-dom';
import { Modal } from 'react-bootstrap';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { Result } from '@zxing/library';
import ItemListSection from '../PickupItemList/ItemListSection';
import ItemsContainer, { ItemsContainerHandle } from '../PickupItemList/ItemsContainer';
import { IPickupItemDetails } from '../../interfaces/pickUpItems';
import { IPickupRequest } from '../../interfaces/bookItem';



// Address Grid Component
const AddressGrid: React.FC<{
    addresses: IAddress[];
    selectedAddressId?: number;
    onSelect: (address: IAddress) => void;
    onClose: () => void;
}> = ({ addresses, selectedAddressId, onSelect, onClose }) => {
    return (
        <div className="modal-container">
            <div className="modal-content bg-light p-2">
                <div className="modal-header">
                    <h2>Select Address</h2>
                    <button className="icon-button" onClick={onClose} aria-label="Close">
                        <FiX size={24} />
                    </button>
                </div>

                <div className="table-responsive">
                    <table className="address-grid-table">
                        <thead>
                            <tr>
                                <th>Select</th>
                                <th>Address Line 1</th>
                                <th>Address Line 2</th>
                                <th>City</th>
                                <th>State</th>
                                <th>Pincode</th>
                                <th>Country</th>
                                <th>Landmark</th>
                            </tr>
                        </thead>
                        <tbody>
                            {addresses.map((address) => (
                                <tr
                                    key={address.addressId}
                                    onClick={() => onSelect(address)}
                                    className={selectedAddressId === address.addressId ? 'selected-row' : ''}
                                >
                                    <td>
                                        <FiMapPin className={`select-icon ${selectedAddressId === address.addressId ? 'selected' : ''}`} />
                                    </td>
                                    <td>{address.addressLine1}</td>
                                    <td>{address.addressLine2 || '-'}</td>
                                    <td>{address.city}</td>
                                    <td>{address.state}</td>
                                    <td>{address.pincode}</td>
                                    <td>{address.country || '-'}</td>
                                    <td>{address.landmark || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

// Barcode Modal Component
const BarcodeModal: React.FC<{
    show: boolean;
    items: IInventoryItem[];
    selectedItems: IInventoryItem[];
    onClose: () => void;
    onAdd: (scannedItems: IInventoryItem[]) => void;
}> = ({ show, items, selectedItems, onClose, onAdd }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [error, setError] = useState('');
    const [scannedItems, setScannedItems] = useState<IInventoryItem[]>([]);
    const codeReaderRef = useRef(new BrowserMultiFormatReader());
    const currentStream = useRef<MediaStream | null>(null);
    const itemsRef = useRef<IInventoryItem[]>(items);
    const [totalWeight, setTotalWeight] = useState<number>(0);

    useEffect(() => {
        itemsRef.current = items;
    }, [items]);

    const stopCamera = () => {
        currentStream.current?.getTracks().forEach(track => track.stop());
        currentStream.current = null;
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    };

    const startCamera = async () => {
        setError('');

        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoDevices = devices.filter(device => device.kind === 'videoinput');
            const deviceId = videoDevices[0]?.deviceId;
            if (!deviceId) throw new Error('No camera found');

            const stream = await navigator.mediaDevices.getUserMedia({
                video: { deviceId, facingMode: 'environment' },
                audio: false,
            });

            currentStream.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await new Promise(resolve => {
                    if (videoRef.current) {
                        videoRef.current.onloadedmetadata = resolve;
                    }
                });
            }

            codeReaderRef.current.decodeFromVideoElement(
                videoRef.current!,
                (result: Result | undefined) => {
                    if (result) {
                        const text = result.getText().trim();
                        const scannedItem = itemsRef.current.find(
                            i => String(i.inventoryItemId) === text
                        );

                        if (scannedItem) {
                            const alreadySelected = selectedItems.some(
                                sel => sel.inventoryItemId === scannedItem.inventoryItemId
                            );

                            if (alreadySelected) {
                                setError(`Item with ID ${text} is already scanned.`);
                                setTimeout(() => setError(''), 2000);
                            } else {
                                const newItem = { ...scannedItem, quantity: 1 };
                                setScannedItems([newItem]);
                            }
                        } else {
                            setError(`No item found for barcode: ${text}`);
                            setTimeout(() => setError(''), 2000);
                        }
                    }
                }
            );
        } catch (err) {
            console.error('Camera error:', err);
            setError('Camera access denied or not found.');
        }
    };

    useEffect(() => {
        if (show) startCamera();
        return () => stopCamera();
    }, [show]);

    const handleAddScannedItems = () => {
        onAdd(scannedItems);
        setScannedItems([]);
        onClose();
    };

    return (
        <Modal
            show={show}
            onHide={() => {
                stopCamera();
                onClose();
            }}
            centered
            backdrop="static"
            className="barcode-modal"
        >
            <Modal.Header closeButton className="barcode-modal-header">
                <Modal.Title className="barcode-modal-title">Scan QR / Barcode</Modal.Title>
            </Modal.Header>

            <Modal.Body className="barcode-modal-body">
                {error ? (
                    <div className="barcode-modal-error">
                        <p>{error}</p>
                    </div>
                ) : (
                    <div className="barcode-camera-container">
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className="barcode-camera-video"
                            style={{ width: '100%', height: '500px', objectFit: 'cover' }}
                        />
                        <div className="scanned-items-count">
                            <p>{scannedItems.length} item{scannedItems.length !== 1 ? 's' : ''} scanned</p>
                        </div>
                    </div>
                )}
            </Modal.Body>

            {scannedItems.length > 0 && (
                <Modal.Footer>
                    <button
                        className="primary-button"
                        onClick={handleAddScannedItems}
                    >
                        Add Item
                    </button>
                </Modal.Footer>
            )}
        </Modal>
    );
};


// Items Modal Component
// const ItemsModal: React.FC<{
//     items: IInventoryItem[];
//     selectedItems: IInventoryItem[];
//     loading: boolean;
//     error: string | null;
//     onAdd: (items: IInventoryItem[]) => void;
//     onClose: () => void;
// }> = ({ items, selectedItems, loading, error, onAdd, onClose }) => {
//     const [localSelectedItems, setLocalSelectedItems] = useState<IInventoryItem[]>(selectedItems);
//     const [quantities, setQuantities] = useState<Record<number, number>>(
//         selectedItems.reduce((acc, item) => ({ ...acc, [item.inventoryItemId]: item.quantity || 1 }), {}
//         ));

//     const handleQuantityChange = (itemId: number, quantity: number) => {
//         setQuantities({ ...quantities, [itemId]: quantity });
//     };

//     const handleAddItems = () => {
//         const updatedItems = localSelectedItems.map(item => ({
//             ...item,
//             quantity: quantities[item.inventoryItemId] || 1
//         }));
//         onAdd(updatedItems);
//         onClose();
//     };

//     const toggleSelect = (item: IInventoryItem) => {
//         const exists = localSelectedItems.some(i => i.inventoryItemId === item.inventoryItemId);
//         if (exists) {
//             setLocalSelectedItems(localSelectedItems.filter(i => i.inventoryItemId !== item.inventoryItemId));
//         } else {
//             setLocalSelectedItems([...localSelectedItems, item]);
//         }
//     };

//     return (
//         <div className="modal-container">
//             <div className="modal-content bg-light p-2">
//                 <div className="modal-header">
//                     <h2>Add Items</h2>
//                     <button className="icon-button" onClick={onClose} aria-label="Close">
//                         <FiX size={24} />
//                     </button>
//                 </div>

//                 {loading ? (
//                     <div className="loading">Loading items...</div>
//                 ) : error ? (
//                     <div className="error">{error}</div>
//                 ) : (
//                     <>
//                         <div className="table-responsive">
//                             <table className="items-grid-table">
//                                 <thead>
//                                     <tr>
//                                         <th>Select</th>
//                                         <th>Name</th>
//                                         <th>Type</th>
//                                         <th>Weight (kg)</th>
//                                         <th>Quantity</th>
//                                     </tr>
//                                 </thead>
//                                 <tbody>
//                                     {items.map(item => {
//                                         const isSelected = localSelectedItems.some(i => i.inventoryItemId === item.inventoryItemId);
//                                         return (
//                                             <tr key={item.inventoryItemId}>
//                                                 <td>
//                                                     <button
//                                                         className={`select-btn ${isSelected ? 'selected' : ''}`}
//                                                         onClick={() => toggleSelect(item)}
//                                                         aria-label={`Select ${item.itemName}`}
//                                                     >
//                                                         {isSelected ? <FiCheck size={16} /> : 'Select'}
//                                                     </button>
//                                                 </td>
//                                                 <td>{item.itemName}</td>
//                                                 <td>{item.itemType}</td>
//                                                 <td>{item.weightKg?.toFixed(2) || 'N/A'}</td>
//                                                 <td>
//                                                     <input
//                                                         type="number"
//                                                         min="1"
//                                                         value={quantities[item.inventoryItemId] || 1}
//                                                         className="quantity-input"
//                                                         onChange={(e) => handleQuantityChange(item.inventoryItemId, parseInt(e.target.value))}
//                                                         aria-label={`Quantity for ${item.itemName}`}
//                                                     />
//                                                 </td>
//                                             </tr>
//                                         );
//                                     })}
//                                 </tbody>
//                             </table>
//                         </div>

//                         <div className="modal-footer">
//                             <button
//                                 className="add-items-btn"
//                                 onClick={handleAddItems}
//                                 disabled={localSelectedItems.length === 0}
//                                 aria-label="Add selected items"
//                             >
//                                 {selectedItems.length > 0 ? 'Update Items' : `Add ${localSelectedItems.length} Item${localSelectedItems.length !== 1 ? 's' : ''}`}
//                             </button>
//                         </div>
//                     </>
//                 )}
//             </div>
//         </div>
//     );
// };

interface AddressDisplayProps {
    address: IAddress | null | undefined;
    title: string;
    onEdit: () => void;
}

const AddressDisplay: React.FC<AddressDisplayProps> = ({ address, title, onEdit }) => {
    return (
        <div className="address-display">
            <div className="address-header">
                <h3>{title}</h3>
                <button className="edit-button" onClick={onEdit} aria-label={`Edit ${title}`}>
                    <FiEdit size={16} /> Edit
                </button>
            </div>
            {address ? (
                <div className="address-content">
                    <p className="main-address">{address.addressLine1}</p>
                    {address.addressLine2 && <p className="secondary-address">{address.addressLine2}</p>}
                    <p className="city-state">
                        {address.city}, {address.state} {address.pincode}
                    </p>
                    {address.country && <p className="country">{address.country}</p>}
                    <div className="additional-info">
                        {address.landmark && (
                            <p className="landmark">
                                <span>Landmark:</span> {address.landmark}
                            </p>
                        )}
                        {(address.latitude && address.longitude) && (
                            <p className="coordinates">
                                <span>Coordinates:</span> {address.latitude}, {address.longitude}
                            </p>
                        )}
                    </div>
                </div>
            ) : (
                <div className="empty-state">
                    <p>No address selected</p>
                </div>
            )}
        </div>
    );
};

const SupplierInformation: React.FC = () => {
    const navigate = useNavigate();
    const [suppliers, setSuppliers] = useState<SupplierDetailsDTO[]>([]);
    const [selectedSupplier, setSelectedSupplier] = useState<SupplierDetailsDTO | null>(null);
    const [items, setItems] = useState<IPickupItemDetails[]>([]);
    const [availableItems, setAvailableItems] = useState<IInventoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [itemsLoading, setItemsLoading] = useState(false);
    const [itemsError, setItemsError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // Form state
    const [pickupDate, setPickupDate] = useState('');
    const [pickupTime, setPickupTime] = useState('');
    const [deliveryEstimate, setDeliveryEstimate] = useState('');
    const [pickupContact, setPickupContact] = useState({
        person: '',
        email: '',
        phone: ''
    });
    const [deliveryContact, setDeliveryContact] = useState({
        person: '',
        phone: ''
    });

    // Modal states
    const [showPickupModal, setShowPickupModal] = useState(false);
    const [showDeliveryModal, setShowDeliveryModal] = useState(false);
    // const [showItemsModal, setShowItemsModal] = useState(false);
    // const [showBarcodeModal, setShowBarcodeModal] = useState(false);
    const [allAddresses, setAllAddresses] = useState<IAddress[]>([]);
    const containerRef = useRef<ItemsContainerHandle>(null);


    // Fetch initial data
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [suppliersResponse, addressesResponse] = await Promise.all([
                    APIs.supplier.getAll(),
                    APIs.address.getAll()
                ]);

                setSuppliers(suppliersResponse);
                setAllAddresses(addressesResponse);

                if (suppliersResponse.length > 0) {
                    const supplier = suppliersResponse[0];
                    setSelectedSupplier({
                        ...supplier,
                        pickUpAddress: supplier.pickUpAddress ? { ...supplier.pickUpAddress } : undefined,
                        deliverAddress: supplier.deliverAddress ? { ...supplier.deliverAddress } : undefined
                    });
                    setPickupContact({
                        person: supplier.contactName || '',
                        email: supplier.email || '',
                        phone: supplier.phone || ''
                    });
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An unknown error occurred');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Fetch inventory items when items modal is shown
    // useEffect(() => {
    //     const fetchInventoryItems = async () => {
    //         if (showItemsModal) {
    //             try {
    //                 setItemsLoading(true);
    //                 setItemsError(null);
    //                 const response = await APIs.inventoryItems.getAll();
    //                 setAvailableItems(response);
    //             } catch (err) {
    //                 setItemsError(err instanceof Error ? err.message : 'Failed to load inventory items');
    //             } finally {
    //                 setItemsLoading(false);
    //             }
    //         }
    //     };

    //     fetchInventoryItems();
    // }, [showItemsModal]);

    // // Fetch inventory items when items modal is shown
    // useEffect(() => {
    //     const fetchInventoryItems = async () => {
    //         if (showBarcodeModal) {
    //             try {
    //                 setItemsLoading(true);
    //                 setItemsError(null);
    //                 const response = await APIs.inventoryItems.getAll();
    //                 setAvailableItems(response);
    //             } catch (err) {
    //                 setItemsError(err instanceof Error ? err.message : 'Failed to load inventory items');
    //             } finally {
    //                 setItemsLoading(false);
    //             }
    //         }
    //     };

    //     fetchInventoryItems();
    // }, [showBarcodeModal]);

    const handlePickupContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setPickupContact(prev => ({ ...prev, [name]: value }));
    };

    const handleDeliveryContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setDeliveryContact(prev => ({ ...prev, [name]: value }));
    };

    const handleSupplierChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const supplierId = parseInt(e.target.value);
        const supplier = suppliers.find((s) => s.supplierId === supplierId) || null;
        setSelectedSupplier(supplier);

        if (supplier) {
            setPickupContact({
                person: supplier.contactName || '',
                email: supplier.email || '',
                phone: supplier.phone || ''
            });
        }
    };

    // const handleAddItems = (newItems: IInventoryItem[]) => {
    //     setItems(prevItems => {
    //         const mergedItems = [...prevItems];
    //         newItems.forEach(newItem => {
    //             const existingItem = mergedItems.find(
    //                 item => item.inventoryItemId === newItem.inventoryItemId
    //             );
    //             if (existingItem) {
    //                 existingItem.quantity = (existingItem.quantity || 1) + (newItem.quantity || 1);
    //             } else {
    //                 mergedItems.push(newItem);
    //             }
    //         });
    //         return mergedItems;
    //     });
    // };

    // const removeItem = (itemId: number) => {
    //     setItems(items.filter(item => item.inventoryItemId !== itemId));
    // };

    const handleItemsChange = (updatedItems: IPickupItemDetails[]) => {
        setItems(updatedItems);
        console.log("itemsss", items);

    };

    useEffect(() => {
        //this updates the data of item from pick item
        console.log("Updated items from ItemsContainer:", items);
    }, [items]);


    // const calculateTotalWeight = () => {
    //     return items.reduce((sum, item) => sum + ((item.quantity || 1) * (item.weightKg || 0)), 0);
    // };

    const handlePickupAddressSelect = (address: IAddress) => {
        if (selectedSupplier) {
            setSelectedSupplier({
                ...selectedSupplier,
                pickUpAddress: { ...address, addressId: address.addressId || 0 } // ensure number
            });
        }
        setShowPickupModal(false);
    };

    const handleDeliveryAddressSelect = (address: IAddress) => {
        if (selectedSupplier) {
            setSelectedSupplier({
                ...selectedSupplier,
                deliverAddress: { ...address, addressId: address.addressId || 0 }
            });
        }
        setShowDeliveryModal(false);
    };


    // const handleSubmit = async () => {
    //     if (!selectedSupplier || !selectedSupplier.pickUpAddress || !selectedSupplier.deliverAddress) return;

    //     try {
    //         setIsSubmitting(true);
    //         setSubmitError(null);
    //         const total = containerRef.current?.getTotalWeight() ?? 0;
    //         console.log("selectedSupplier", selectedSupplier);

    //         const pickupData: IPickupRequest = {
    //             supplierId: selectedSupplier.supplierId,
    //             requestedPickupDate: pickupDate,
    //             requestedTimeSlot: pickupTime,
    //             pickupAddressId: selectedSupplier.pickUpAddress.addressId || 0,
    //             deliveryAddressId: selectedSupplier.deliverAddress.addressId || 0,
    //             deliveryRecipientName: deliveryContact.person,
    //             deliveryRecipientContactNumber: deliveryContact.phone,
    //             pickupStatusId: 1, // Assuming status 1 is "Pending"
    //             estimatedTotalWeightKg: total,
    //             pickupItems: items.map(item => ({
    //                 pickupItemId: 0,
    //                 inventoryItemId: item.inventoryItemId!,
    //                 quantity: item.quantity || 1
    //             })),
    //             // items: items.map(item => ({
    //             //     inventoryItemId: item.inventoryItemId,
    //             //     quantity: item.quantity || 1
    //             // })),
    //             pickupId: 0,
    //         };

    //         // const response = await APIs.pickup.add({ pickup: pickupData }); 
    //         // console.log("Pickup response", response);


    //         // navigate(`/pickups/${response}`);

    //     } catch (err) {
    //         setSubmitError(err instanceof Error ? err.message : 'Failed to create pickup');
    //     } finally {
    //         setIsSubmitting(false);
    //     }
    // };

    // const handleSubmit = async () => {
    //     if (
    //         !selectedSupplier ||
    //         !selectedSupplier.pickUpAddress?.addressId ||
    //         !selectedSupplier.deliverAddress?.addressId
    //     ) {
    //         setSubmitError('Supplier or address information is missing.');
    //         return;
    //     }

    //     try {
    //         setIsSubmitting(true);
    //         setSubmitError(null);

    //         const total = containerRef.current?.getTotalWeight() ?? 0;
    //         const formattedPickupDate = pickupDate
    //             ? new Date(pickupDate).toISOString()
    //             : new Date().toISOString(); // fallback to now if not set


    //         const pickupData: IPickupRequest = {
    //             supplierId: selectedSupplier.supplierId,
    //             requestedPickupDate: formattedPickupDate,
    //             requestedTimeSlot: pickupTime,
    //             pickupAddressId: selectedSupplier.pickUpAddress.addressId || 0,
    //             deliveryAddressId: selectedSupplier.deliverAddress.addressId || 0,
    //             deliveryRecipientName: deliveryContact.person,
    //             deliveryRecipientContactNumber: deliveryContact.phone,
    //             pickupStatusId: 1, // Assuming status 1 is "Pending"
    //             estimatedTotalWeightKg: total,
    //             pickupItems: items.map(item => ({
    //                 pickupItemId: 0,
    //                 inventoryItemId: item.inventoryItemId!,
    //                 quantity: item.quantity || 1,
    //             })),
    //             pickupId: 0,
    //         };

    //         const response = await APIs.pickup.add(pickupData);
    //         console.log("Pickup response", response);

    //         // Optional: navigate after success
    //         // navigate(`/pickups/${response.id || response.pickupId}`);
    //     } catch (err) {
    //         setSubmitError(err instanceof Error ? err.message : 'Failed to create pickup');
    //     } finally {
    //         setIsSubmitting(false);
    //     }
    // };

    const handleSubmit = async () => {
        if (
            !selectedSupplier ||
            !selectedSupplier.pickUpAddress?.addressId ||
            !selectedSupplier.deliverAddress?.addressId
        ) {
            setSubmitError('Supplier or address information is missing.');
            return;
        }

        try {
            setIsSubmitting(true);
            setSubmitError(null);

            const total = containerRef.current?.getTotalWeight() ?? 0;

            // Ensure pickupDate is in valid ISO format
            const formattedPickupDate = pickupDate
                ? new Date(pickupDate).toISOString()
                : new Date().toISOString(); // fallback to now if not set

            const pickupData: IPickupRequest = {
                supplierId: selectedSupplier.supplierId,
                requestedPickupDate: formattedPickupDate,
                requestedTimeSlot: pickupTime || "", // optional or fallback
                pickupAddressId: selectedSupplier.pickUpAddress.addressId,
                deliveryAddressId: selectedSupplier.deliverAddress.addressId,
                deliveryRecipientName: deliveryContact.person || "",
                deliveryRecipientContactNumber: deliveryContact.phone || "",
                pickupStatusId: 1, // Pending
                estimatedTotalWeightKg: total,
                pickupItems: items.map(item => ({
                    pickupItemId: 0,
                    inventoryItemId: item.inventoryItemId!,
                    quantity: item.quantity || 1,
                })),
                pickupId: 0,
            };

            const response = await APIs.pickup.add(pickupData); // ✅ correct
            console.log("Pickup response", response);

            // Optional redirect after success
            navigate(`/booking/pickupList`);

            // navigate(`/pickups/${response.id || response.pickupId}`);
        } catch (err) {
            setSubmitError(err instanceof Error ? err.message : 'Failed to create pickup');
        } finally {
            setIsSubmitting(false);
        }
    };



    if (loading) return <div className="loading">Loading supplier data...</div>;
    if (error) return <div className="error">Error: {error}</div>;

    return (
        <div className="supplier-dashboard">
            <header className="dashboard-header">
                <h1>Supplier Information</h1>
                <p>Manage your supplier details and order information</p>
            </header>

            <section className="supplier-selection card">
                <h2 className="section-title">Supplier Selection</h2>
                <div className="select-wrapper">
                    <select
                        onChange={handleSupplierChange}
                        className="styled-select"
                        value={selectedSupplier?.supplierId || ''}
                        aria-label="Select supplier"
                    >
                        <option value="">Select a supplier</option>
                        {suppliers.map((supplier) => (
                            <option key={supplier.supplierId} value={supplier.supplierId}>
                                {supplier.supplierName || `Supplier ${supplier.supplierId}`}
                            </option>
                        ))}
                    </select>
                    <FiChevronDown className="select-arrow" size={18} />
                </div>
            </section>

            {selectedSupplier && (
                <>
                    <div className="info-row card pickup-info">
                        <div className="row-title">
                            <h2><FiMapPin className="icon" /> Pickup Information</h2>
                            <button
                                className="edit-button"
                                onClick={() => setShowPickupModal(true)}
                                aria-label="Edit pickup address"
                            >
                                <FiEdit size={16} /> Edit Address
                            </button>
                        </div>
                        <div className="row-content">
                            <div className="info-column">
                                <div className="info-item">
                                    <FiUser className="info-icon" />
                                    <label className="info-label">Contact Person</label>
                                    <input
                                        type="text"
                                        name="person"
                                        className="form-control"
                                        value={pickupContact.person}
                                        onChange={handlePickupContactChange}
                                        placeholder="Enter contact person"
                                        aria-label="Pickup contact person"
                                    />
                                </div>
                                <div className="info-item">
                                    <FiMail className="info-icon" />
                                    <label className="info-label">Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        className="form-control"
                                        value={pickupContact.email}
                                        onChange={handlePickupContactChange}
                                        placeholder="Enter email"
                                        aria-label="Pickup email"
                                    />
                                </div>
                                <div className="info-item">
                                    <FiPhone className="info-icon" />
                                    <label className="info-label">Phone</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        className="form-control"
                                        value={pickupContact.phone}
                                        onChange={handlePickupContactChange}
                                        placeholder="Enter phone number"
                                        aria-label="Pickup phone"
                                    />
                                </div>
                                <div className="time-selection">
                                    <div className="info-item">
                                        <FiCalendar className="info-icon" />
                                        <label className="info-label">Pickup Date</label>
                                        <input
                                            type="date"
                                            className="form-control"
                                            value={pickupDate}
                                            onChange={(e) => setPickupDate(e.target.value)}
                                            aria-label="Pickup date"
                                        />
                                    </div>
                                    <div className="info-item">
                                        <FiClock className="info-icon" />
                                        <label className="info-label">Pickup Time</label>
                                        <input
                                            type="time"
                                            className="form-control"
                                            value={pickupTime}
                                            onChange={(e) => setPickupTime(e.target.value)}
                                            aria-label="Pickup time"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="address-column">
                                <AddressDisplay
                                    address={selectedSupplier.pickUpAddress}
                                    title="Pickup Address"
                                    onEdit={() => setShowPickupModal(true)}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="info-row card delivery-info">
                        <div className="row-title">
                            <h2><FiMapPin className="icon" /> Delivery Information</h2>
                            <button
                                className="edit-button"
                                onClick={() => setShowDeliveryModal(true)}
                                aria-label="Edit delivery address"
                            >
                                <FiEdit size={16} /> Edit Address
                            </button>
                        </div>
                        <div className="row-content">
                            <div className="info-column">
                                <div className="info-item">
                                    <FiUser className="info-icon" />
                                    <label className="info-label">Contact Person</label>
                                    <input
                                        type="text"
                                        name="person"
                                        className="form-control"
                                        value={deliveryContact.person}
                                        onChange={handleDeliveryContactChange}
                                        placeholder="Enter contact person"
                                        aria-label="Delivery contact person"
                                    />
                                </div>
                                <div className="info-item">
                                    <FiPhone className="info-icon" />
                                    <label className="info-label">Phone</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        className="form-control"
                                        value={deliveryContact.phone}
                                        onChange={handleDeliveryContactChange}
                                        placeholder="Enter phone number"
                                        aria-label="Delivery phone"
                                    />
                                </div>
                                {/* <div className="info-item">
                                    <FiClock className="info-icon" />
                                    <label className="info-label">Delivery Estimate</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Estimated delivery time"
                                        value={deliveryEstimate}
                                        onChange={(e) => setDeliveryEstimate(e.target.value)}
                                        aria-label="Delivery estimate"
                                    />
                                </div> */}
                            </div>
                            <div className="address-column">
                                <AddressDisplay
                                    address={selectedSupplier.deliverAddress ?? null}
                                    title="Delivery Address"
                                    onEdit={() => setShowDeliveryModal(true)}
                                />
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* <section className="items-list card">
                <div className="section-header">
                    <h2 className="section-title">Items List</h2>
                    <div className='d-flex gap-2'>
                        <button
                            className="edit-button"
                            onClick={() => setShowBarcodeModal(true)}
                            aria-label="Scan Barcode"
                        >
                            <BsUpcScan size={16} /> Scan Barcode
                        </button>
                        <button
                            className="primary-button"
                            onClick={() => setShowItemsModal(true)}
                            aria-label="Add items"
                        >
                            <FiPlus size={16} /> {items.length > 0 ? 'Edit Items' : 'Add Items'}
                        </button>
                    </div>
                </div>

                {items.length === 0 ? (
                    <div className="empty-state">
                        <p>No items added yet</p>
                        <button
                            className="outline-button"
                            onClick={() => setShowItemsModal(true)}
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
                                {items.map((item) => (
                                    <tr key={item.inventoryItemId}>
                                        <td>{item.itemName}</td>
                                        <td>{item.itemType}</td>
                                        <td>{item.quantity}</td>
                                        <td>{item.weightKg?.toFixed(2) || 'N/A'}</td>
                                        <td>{((item.quantity || 1) * (item.weightKg || 0)).toFixed(2)}</td>
                                        <td>
                                            <button
                                                className="icon-button danger"
                                                onClick={() => removeItem(item.inventoryItemId)}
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
            </section> */}

            <ItemsContainer ref={containerRef} onItemsChange={handleItemsChange} pickupId={0} />

            <div className="submit-section">
                <button
                    // className="submit-button"
                    className="btn btn-primary d-flex align-items-center gap-2"
                    onClick={handleSubmit}
                    disabled={isSubmitting || !selectedSupplier || items.length === 0 || !selectedSupplier.pickUpAddress || !selectedSupplier.deliverAddress}
                    aria-label="Submit pickup request"
                >
                    <FiSave size={18} /> {isSubmitting ? 'Submitting...' : 'Submit Pickup Request'}
                </button>
                {submitError && <div className="error">{submitError}</div>}
            </div>

            {showPickupModal && (
                <AddressGrid
                    addresses={allAddresses}
                    selectedAddressId={selectedSupplier?.pickUpAddress?.addressId}
                    onSelect={handlePickupAddressSelect}
                    onClose={() => setShowPickupModal(false)}
                />
            )}

            {showDeliveryModal && (
                <AddressGrid
                    addresses={allAddresses}
                    selectedAddressId={selectedSupplier?.deliverAddress?.addressId}
                    onSelect={handleDeliveryAddressSelect}
                    onClose={() => setShowDeliveryModal(false)}
                />
            )}

            {/* {showBarcodeModal && (
                    <BarcodeModal
                        key={showBarcodeModal ? 'open' : 'closed'}
                        show={showBarcodeModal}
                        items={availableItems}
                        selectedItems={items}
                        onAdd={handleAddItems}
                        onClose={() => setShowBarcodeModal(false)}
                    />
                )


            {showItemsModal && (
                <ItemsModal
                    items={availableItems}
                    selectedItems={items}
                    loading={itemsLoading}
                    error={itemsError}
                    onAdd={handleAddItems}
                    onClose={() => setShowItemsModal(false)}
                />
            )} */}
        </div>
    );
};

export default SupplierInformation;