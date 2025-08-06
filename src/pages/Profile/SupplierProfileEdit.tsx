// SupplierEdit.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Container, Card, Row, Col, Button, Spinner, Alert, Form,
    Modal, Badge
} from 'react-bootstrap';
import {
    ArrowLeft, PersonFill, TelephoneFill, EnvelopeFill,
    GeoFill, CreditCardFill, Truck, X, Check, Upload
} from 'react-bootstrap-icons';
import { APIs } from '../../services/HttpService';
import { IAddress } from '../../interfaces/Address';
import { User } from '../../interfaces/User';
import './SupplierProfileEdit.css';

type AddressType = 'primary' | 'billing' | 'pickup' | 'delivery';

const SupplierProfileEdit: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // User data state
    const [userData, setUserData] = useState<User>({
        username: '',
        passwordHash: '',
        email: '',
        phone: '',
        isActive: true,
        roles: []
    });

    // Address states
    const [primaryAddress, setPrimaryAddress] = useState<IAddress | null>(null);
    const [billingAddress, setBillingAddress] = useState<IAddress | null>(null);
    const [pickupAddress, setPickupAddress] = useState<IAddress | null>(null);
    const [deliveryAddress, setDeliveryAddress] = useState<IAddress | null>(null);

    // Address modal state
    const [showAddressModal, setShowAddressModal] = useState<AddressType | null>(null);
    const [allAddresses, setAllAddresses] = useState<IAddress[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const userRes = await APIs.auth.myDetails();
                const userId = userRes?.data?.user?.userId;
                if (!userId) throw new Error("User not found");

                const user = await APIs.users.getById(userId);
                setUserData(user);

                // Fetch all available addresses
                const addresses = await APIs.address.getAll();
                setAllAddresses(addresses);

                // Fetch user addresses
                const [
                    primary,
                    billing,
                    pickup,
                    delivery,
                ] = await Promise.all([
                    user.primaryAddressId ? APIs.address.getById(user.primaryAddressId) : null,
                    user.billingAddressId ? APIs.address.getById(user.billingAddressId) : null,
                    user.pickUpAddressId ? APIs.address.getById(user.pickUpAddressId) : null,
                    user.deliverAddressId ? APIs.address.getById(user.deliverAddressId) : null,
                ]);

                setPrimaryAddress(primary);
                setBillingAddress(billing);
                setPickupAddress(pickup);
                setDeliveryAddress(delivery);
            } catch (err) {
                console.error(err);
                setError("Failed to load profile data");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setUserData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSaving(true);
            setError(null);

            // Update user data
            await APIs.users.update(userData);

            // Update addresses
            const updatePromises = [];

            if (primaryAddress) {
                if (primaryAddress.addressId) {
                    updatePromises.push(APIs.address.update(primaryAddress));
                } else {
                    updatePromises.push(
                        APIs.address.add(primaryAddress).then(id => {
                            setUserData(prev => ({ ...prev, primaryAddressId: id }));
                        })
                    );
                }
            }

            // Similar updates for other addresses...

            await Promise.all(updatePromises);

            setSuccess("Profile updated successfully!");
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            console.error(err);
            setError("Failed to update profile. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    const handleAddressSelect = (type: AddressType, address: IAddress) => {
        switch (type) {
            case 'primary':
                setPrimaryAddress(address);
                break;
            case 'billing':
                setBillingAddress(address);
                break;
            case 'pickup':
                setPickupAddress(address);
                break;
            case 'delivery':
                setDeliveryAddress(address);
                break;
        }
        setShowAddressModal(null);
    };

    const renderAddressCard = (type: AddressType, address: IAddress | null, title: string, icon: React.ReactNode) => (
        <Card className="mb-4 border-0 shadow-sm h-100">
            <Card.Header className="bg-white border-bottom-0 d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                    <span className="address-icon me-2 text-primary">{icon}</span>
                    <h5 className="mb-0">{title}</h5>
                </div>
                {/* <Button
                    variant="outline-primary"
                    size="sm"
                    className="rounded-pill"
                    onClick={() => setShowAddressModal(type)}
                >
                    Select Address
                </Button> */}
            </Card.Header>
            <Card.Body className="pt-0">
                {address ? (
                    <div className="address-details">
                        <div className="mb-3">
                            {address.addressLine1 && <p className="mb-1"><strong>Address:</strong> {address.addressLine1}</p>}
                            {address.addressLine2 && <p className="mb-1 text-muted">{address.addressLine2}</p>}
                        </div>
                        <div className="d-flex flex-wrap gap-4">
                            {address.city && <div><strong>City:</strong> <span className="text-muted">{address.city}</span></div>}
                            {address.state && <div><strong>State:</strong> <span className="text-muted">{address.state}</span></div>}
                            {address.pincode && <div><strong>Postal Code:</strong> <span className="text-muted">{address.pincode}</span></div>}
                            {address.country && <div><strong>Country:</strong> <span className="text-muted">{address.country}</span></div>}
                            {address.landmark && <div><strong>Landmark:</strong> <span className="text-muted">{address.landmark}</span></div>}
                        </div>
                    </div>
                ) : (
                    <div className="text-muted py-3">No address selected</div>
                )}
            </Card.Body>
        </Card>
    );

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3">Loading profile data...</p>
            </Container>
        );
    }

    return (
        <Container className="supplier-edit-container py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="mb-0 text-primary">
                    <PersonFill className="me-2" /> Edit Profile
                </h2>
                <Button
                    variant="outline-secondary"
                    onClick={() => navigate(-1)}
                    className="rounded-pill"
                >
                    <ArrowLeft className="me-2" /> Cancel
                </Button>
            </div>

            {error && (
                <Alert variant="danger" className="mb-4" dismissible onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            {success && (
                <Alert variant="success" className="mb-4" dismissible onClose={() => setSuccess(null)}>
                    <Check className="me-2" /> {success}
                </Alert>
            )}

            <Form onSubmit={handleSubmit}>
                <Card className="shadow-sm border-0 rounded-4 overflow-hidden mb-4">
                    <Card.Body className="p-4">
                        <Row className="g-4">
                            <Col md={8}>
                                <Card className="border-0">
                                    <Card.Body>
                                        <Form.Group className="mb-4">
                                            <Form.Label>Username</Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="username"
                                                value={userData.username}
                                                onChange={handleInputChange}
                                                required
                                                disabled
                                            />
                                        </Form.Group>

                                        <Row className="g-3">
                                            <Col md={6}>
                                                <Form.Group className="mb-4">
                                                    <Form.Label>Email Address</Form.Label>
                                                    <Form.Control
                                                        type="email"
                                                        name="email"
                                                        value={userData.email}
                                                        onChange={handleInputChange}
                                                        required
                                                        // disabled
                                                    />
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group className="mb-4">
                                                    <Form.Label>Phone Number</Form.Label>
                                                    <Form.Control
                                                        type="tel"
                                                        name="phone"
                                                        value={userData.phone}
                                                        onChange={handleInputChange}
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </Row>
                                    </Card.Body>
                                </Card>
                            </Col>

                            <Col md={4}>
                                <Card className="border-0 h-100">
                                    <Card.Body className="d-flex flex-column align-items-center">
                                        <div className="position-relative mb-3">
                                            <div
                                                className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center"
                                                style={{ width: '180px', height: '180px' }}
                                            >
                                                <PersonFill size={72} className="text-primary" />
                                            </div>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>
                    </Card.Body>
                </Card>

                {/* Address Sections */}
                {renderAddressCard('primary', primaryAddress, 'Primary Address', <GeoFill />)}

                {userData.roles.includes(3) && (
                    <>
                        {renderAddressCard('billing', billingAddress, 'Billing Address', <CreditCardFill />)}
                        {renderAddressCard('pickup', pickupAddress, 'Pickup Address', <Truck />)}
                        {renderAddressCard('delivery', deliveryAddress, 'Delivery Address', <Truck className="text-warning" />)}
                    </>
                )}

                <div className="d-flex justify-content-end mt-4">
                    <Button
                        variant="primary"
                        type="submit"
                        className="rounded-pill px-4"
                        disabled={saving}
                    >
                        {saving ? (
                            <>
                                <Spinner as="span" animation="border" size="sm" className="me-2" />
                                Saving...
                            </>
                        ) : (
                            'Save Changes'
                        )}
                    </Button>
                </div>
            </Form>

            {/* Address Selection Modal */}
            <Modal show={showAddressModal !== null} onHide={() => setShowAddressModal(null)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Select {showAddressModal ? `${showAddressModal.charAt(0).toUpperCase() + showAddressModal.slice(1)} Address` : ''}</Modal.Title>
                </Modal.Header>
                <Modal.Body style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                    <div className="table-responsive">
                        <table className="table table-hover">
                            <thead className="table-light">
                                <tr>
                                    <th></th>
                                    <th>Address Line 1</th>
                                    <th>Address Line 2</th>
                                    <th>City</th>
                                    <th>State</th>
                                    <th>Postal Code</th>
                                    <th>Country</th>
                                </tr>
                            </thead>
                            <tbody>
                                {allAddresses.map(address => (
                                    <tr
                                        key={address.addressId}
                                        onClick={() => showAddressModal && handleAddressSelect(showAddressModal, address)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <td>
                                            <Form.Check
                                                type="radio"
                                                checked={
                                                    (showAddressModal === 'primary' && primaryAddress?.addressId === address.addressId) ||
                                                    (showAddressModal === 'billing' && billingAddress?.addressId === address.addressId) ||
                                                    (showAddressModal === 'pickup' && pickupAddress?.addressId === address.addressId) ||
                                                    (showAddressModal === 'delivery' && deliveryAddress?.addressId === address.addressId)
                                                }
                                                readOnly
                                            />
                                        </td>
                                        <td>{address.addressLine1}</td>
                                        <td>{address.addressLine2 || '-'}</td>
                                        <td>{address.city}</td>
                                        <td>{address.state}</td>
                                        <td>{address.pincode}</td>
                                        <td>{address.country || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowAddressModal(null)}>
                        Close
                    </Button>
                    <Button
                        variant="primary"
                        onClick={() => {
                            if (showAddressModal) {
                                const currentAddress =
                                    showAddressModal === 'primary' ? primaryAddress :
                                        showAddressModal === 'billing' ? billingAddress :
                                            showAddressModal === 'pickup' ? pickupAddress :
                                                deliveryAddress;

                                if (currentAddress) {
                                    handleAddressSelect(showAddressModal, currentAddress);
                                }
                            }
                        }}
                        disabled={
                            !(showAddressModal && (
                                (showAddressModal === 'primary' && primaryAddress) ||
                                (showAddressModal === 'billing' && billingAddress) ||
                                (showAddressModal === 'pickup' && pickupAddress) ||
                                (showAddressModal === 'delivery' && deliveryAddress)
                            )
                            )}


                    >
                        Select Address
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default SupplierProfileEdit;