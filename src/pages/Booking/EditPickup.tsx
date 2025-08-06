import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Form, Button, Card, Container, Spinner, 
  Alert, Row, Col, Badge 
} from 'react-bootstrap';
import { 
  Truck, Calendar, Person, Phone, 
  Clock, ArrowLeft, CheckCircle, 
} from 'react-bootstrap-icons';
import { APIs } from '../../services/HttpService';
import './EditPickup.css';
import { IPickupDetailDTO } from '../../interfaces/bookItem';

const EditPickup: React.FC = () => {
    const { pickupId } = useParams<{ pickupId: string }>();
    const navigate = useNavigate();

    const [pickup, setPickup] = useState<IPickupDetailDTO | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const fetchPickup = async () => {
            try {
                if (!pickupId) return;
                const data = await APIs.pickup.getById(Number(pickupId));
                const mapped: IPickupDetailDTO = {
                    ...data,
                    statusName: data.statusName ?? "pending"
                };
                setPickup(mapped);
            } catch (err) {
                setError("Failed to load pickup details.");
            } finally {
                setLoading(false);
            }
        };
        fetchPickup();
    }, [pickupId]);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        if (!pickup) return;
        const { name, value } = e.target;
        setPickup(prev => prev ? { ...prev, [name]: value } : null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!pickup) return;
        setSaving(true);
        setError(null);
        setSuccess(false);
        try {
            //await APIs.pickup.update(pickup);
            setSuccess(true);
            setTimeout(() => navigate('/booking/pickupList'), 1500);
        } catch (err) {
            setError("Failed to update pickup. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="grow" variant="primary" />
                <p className="mt-3 text-muted">Loading pickup details...</p>
            </Container>
        );
    }

    if (!pickup) {
        return (
            <Container className="py-5 text-center">
                <Alert variant="danger" className="shadow-sm">
                    <Alert.Heading>Error!</Alert.Heading>
                    <p>{error || "Pickup not found"}</p>
                    <hr />
                    <Button variant="outline-danger" onClick={() => navigate(-1)}>
                        Go Back
                    </Button>
                </Alert>
            </Container>
        );
    }

    return (
        <Container className="edit-pickup-container py-4">
            <Button
                variant="outline-secondary"
                className="mb-4 d-flex align-items-center back-button"
                onClick={() => navigate(-1)}
            >
                <ArrowLeft className="me-2" size={18} />
                Back to Pickups
            </Button>

            <Card className="shadow-sm border-0 rounded-3 overflow-hidden">
                <Card.Header className="bg-white py-3">
                    <div className="d-flex justify-content-between align-items-center flex-wrap">
                        <div className="d-flex align-items-center mb-2 mb-md-0">
                            <div className="pickup-icon bg-primary bg-opacity-10 rounded-circle me-3 d-flex align-items-center justify-content-center">
                                <Truck size={28} className="text-primary" />
                            </div>
                            <div>
                                <h3 className="mb-0 fw-bold">Edit Pickup</h3>
                                <small className="text-muted">ID: #{pickup.pickupId}</small>
                            </div>
                        </div>
                        <Badge 
                            bg="info" 
                            className="py-2 px-3 status-badge"
                            pill
                        >
                            {pickup.statusName || 'Pending'}
                        </Badge>
                    </div>
                </Card.Header>

                <Card.Body className="p-4">
                    {success && (
                        <Alert
                            variant="success"
                            className="d-flex align-items-center border-0 shadow-sm"
                            onClose={() => setSuccess(false)}
                            dismissible
                        >
                            <CheckCircle className="me-2" size={20} />
                            <div>
                                <Alert.Heading className="mb-1">Success!</Alert.Heading>
                                <p className="mb-0 small">Pickup has been updated successfully.</p>
                            </div>
                        </Alert>
                    )}

                    {error && (
                        <Alert variant="danger" className="border-0 shadow-sm">
                            <Alert.Heading>Error!</Alert.Heading>
                            <p>{error}</p>
                        </Alert>
                    )}

                    <Form onSubmit={handleSubmit}>
                        {/* Supplier and Date Section */}
                        <div className="info-section mb-4 p-4 bg-light rounded-3">
                            <h5 className="mb-4 text-primary">
                                <Truck className="me-2" /> Pickup Information
                            </h5>
                            
                            <Row className="g-3">
                                <Col md={6}>
                                    <Form.Group className="position-relative">
                                        <Form.Label className="d-flex align-items-center">
                                            <Person className="me-2 text-muted" /> Supplier Name
                                        </Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="supplierName"
                                            value={pickup.supplier?.supplierName || ""}
                                            disabled
                                            className="ps-4"
                                        />
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="position-relative">
                                        <Form.Label className="d-flex align-items-center">
                                            <Calendar className="me-2 text-muted" /> Scheduled Date
                                        </Form.Label>
                                        <Form.Control
                                            type="date"
                                            name="requestedPickupDate"
                                            value={pickup.requestedPickupDate?.split('T')[0] || ""}
                                            onChange={handleChange}
                                            className="ps-4"
                                        />
                                    </Form.Group>
                                </Col>
                            </Row>
                        </div>

                        {/* Time and Recipient Section */}
                        <div className="info-section mb-4 p-4 bg-light rounded-3">
                            <h5 className="mb-4 text-primary">
                                <Clock className="me-2" /> Time & Recipient Details
                            </h5>
                            
                            <Row className="g-3">
                                <Col md={6}>
                                    <Form.Group className="position-relative">
                                        <Form.Label className="d-flex align-items-center">
                                            <Clock className="me-2 text-muted" /> Time Slot
                                        </Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="requestedTimeSlot"
                                            value={pickup.requestedTimeSlot || ""}
                                            onChange={handleChange}
                                            className="ps-4"
                                        />
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="position-relative">
                                        <Form.Label className="d-flex align-items-center">
                                            <Person className="me-2 text-muted" /> Delivery Recipient
                                        </Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="deliveryRecipientName"
                                            value={pickup.deliveryRecipientName || ""}
                                            onChange={handleChange}
                                            className="ps-4"
                                        />
                                    </Form.Group>
                                </Col>
                            </Row>
                        </div>

                        {/* Contact and Instructions Section */}
                        <div className="info-section mb-4 p-4 bg-light rounded-3">
                            <h5 className="mb-4 text-primary">
                                <Phone className="me-2" /> Contact & Instructions
                            </h5>
                            
                            <Row className="g-3">
                                <Col md={6}>
                                    <Form.Group className="position-relative">
                                        <Form.Label className="d-flex align-items-center">
                                            <Phone className="me-2 text-muted" /> Recipient Contact
                                        </Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="deliveryRecipientContactNumber"
                                            value={pickup.deliveryRecipientContactNumber || ""}
                                            onChange={handleChange}
                                            className="ps-4"
                                        />
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="position-relative">
                                        <Form.Label className="d-flex align-items-center">
                                            Driver Instructions
                                        </Form.Label>
                                        <Form.Control
                                            as="textarea"
                                            rows={3}
                                            name="overallInstructionsForDriver"
                                            value={pickup.overallInstructionsForDriver || ""}
                                            onChange={handleChange}
                                            className="ps-4"
                                        />
                                    </Form.Group>
                                </Col>
                            </Row>
                        </div>

                        {/* Form Actions */}
                        <div className="form-actions border-top pt-4">
                            <div className="d-flex justify-content-end gap-3">
                                <Button
                                    variant="outline-secondary"
                                    size="lg"
                                    onClick={() => navigate(-1)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    variant="primary"
                                    size="lg"
                                    type="submit"
                                    className="submit-button"
                                    disabled={saving}
                                >
                                    {saving ? (
                                        <>
                                            <Spinner
                                                as="span"
                                                animation="border"
                                                size="sm"
                                                role="status"
                                                aria-hidden="true"
                                                className="me-2"
                                            />
                                            Saving...
                                        </>
                                    ) : (
                                        'Update Pickup'
                                    )}
                                </Button>
                            </div>
                        </div>
                    </Form>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default EditPickup;