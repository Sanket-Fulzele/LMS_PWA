import React, { useEffect, useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { Result } from '@zxing/library';
import { IInventoryItem } from '../../interfaces/InventoryItem';

interface BarcodeModalProps {
    show: boolean;
    items: IInventoryItem[];
    selectedItems: IInventoryItem[];
    onClose: () => void;
    onAdd: (scannedItems: IInventoryItem[]) => void;
}

const BarcodeModal: React.FC<BarcodeModalProps> = ({
    show,
    items,
    selectedItems,
    onClose,
    onAdd
}) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [error, setError] = useState('');
    const [scannedItems, setScannedItems] = useState<IInventoryItem[]>([]);
    const codeReaderRef = useRef(new BrowserMultiFormatReader());
    const currentStream = useRef<MediaStream | null>(null);
    const itemsRef = useRef<IInventoryItem[]>(items);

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

export default BarcodeModal;
