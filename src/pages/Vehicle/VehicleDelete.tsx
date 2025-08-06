import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Button, Card, Alert, Spinner, Table, Badge } from 'react-bootstrap';
import { Truck, ExclamationTriangleFill, ArrowLeft, CheckCircleFill } from 'react-bootstrap-icons';
import { APIs } from '../../services/HttpService';
import { Vehicle, VehicleDetailDTO } from '../../interfaces/Vehicle';

const DeleteVehicle: React.FC = () => {
    const { vehicleId } = useParams<{ vehicleId: string }>();
    const navigate = useNavigate();
    const [vehicle, setVehicle] = useState<Vehicle | null>(null);
    const [loading, setLoading] = useState(true);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch vehicle details
    useEffect(() => {
        const fetchVehicle = async () => {
            if (!vehicleId) return;
            try {
                setLoading(true);
                const data: VehicleDetailDTO = await APIs.vehicles.getById(Number(vehicleId));

                // Normalize into Vehicle type
                const normalized: Vehicle = {
                    vehicleId: data.vehicleId,
                    vehicleNumber: data.vehicleNumber ?? '',
                    vehicleType: data.vehicleType ?? '',
                    capacity: data.capacity ?? 0,
                    driverId: data.driverId ?? 0,
                    isActive: data.isActive ?? false,
                };

                setVehicle(normalized);
            } catch (err) {
                console.error('Error fetching vehicle:', err);
                setError('Failed to load vehicle details.');
            } finally {
                setLoading(false);
            }
        };
        fetchVehicle();
    }, [vehicleId]);


    // Delete handler
    const handleDelete = async () => {
        if (!vehicleId) return;
        setIsDeleting(true);
        setError(null);

        try {
            const result = await APIs.vehicles.delete(Number(vehicleId));
            if (result) {
                setShowSuccess(true);
                setTimeout(() => navigate('/vehicles'), 1500);
            } else {
                setError('Failed to delete vehicle. Please try again.');
            }
        } catch (err) {
            console.error('Error deleting vehicle:', err);
            setError('Failed to delete vehicle. Please try again.');
        } finally {
            setIsDeleting(false);
        }
    };

    const getStatusBadge = (isActive?: boolean) => {
        return isActive ? (
            <Badge bg="success">Active</Badge>
        ) : (
            <Badge bg="secondary">Inactive</Badge>
        );
    };

    return (
        <Container className="py-4">
            <div className="d-flex justify-content-center">
                <Card className="border-1 shadow-lg rounded-3 overflow-hidden" style={{ maxWidth: '700px', width: '100%' }}>
                    <Card.Header className="bg-danger text-white py-3">
                        <div className="d-flex align-items-center justify-content-center">
                            <Button
                                variant="link"
                                className="text-white me-3 p-0 position-absolute start-0 ms-3"
                                onClick={() => navigate('/vehicles')}
                                aria-label="Go back"
                            >
                                <ArrowLeft size={24} />
                            </Button>
                            <div className="d-flex align-items-center">
                                <ExclamationTriangleFill size={28} className="me-3" />
                                <h2 className="h4 mb-0 fw-semibold">Delete Vehicle</h2>
                            </div>
                        </div>
                    </Card.Header>

                    <Card.Body className="p-4 text-center">
                        {loading ? (
                            <div className="py-4">
                                <Spinner animation="border" variant="primary" />
                                <p className="text-muted mt-2">Loading vehicle details...</p>
                            </div>
                        ) : showSuccess ? (
                            <div className="py-4">
                                <CheckCircleFill size={48} className="text-success mb-3" />
                                <h4 className="mb-3">Vehicle deleted successfully!</h4>
                                <p className="text-muted">Redirecting to vehicles list...</p>
                                <Spinner animation="border" variant="success" className="mt-3" />
                            </div>
                        ) : vehicle ? (
                            <>
                                <div className="mb-4">
                                    <Truck size={48} className="text-danger mb-3" />
                                    <h4 className="mb-3">
                                        Are you sure you want to delete vehicle ?
                                    </h4>
                                    <p className="text-muted">
                                        This action cannot be undone. All data associated with this vehicle will be permanently removed.
                                    </p>
                                </div>

                                <Table bordered hover size="sm" className="mb-4 text-start">
                                    <tbody>
                                        <tr>
                                            <th>Vehicle Number</th>
                                            <td>{vehicle.vehicleNumber}</td>
                                        </tr>
                                        <tr>
                                            <th>Type</th>
                                            <td>{vehicle.vehicleType}</td>
                                        </tr>
                                        <tr>
                                            <th>Capacity</th>
                                            <td>{vehicle.capacity} kg</td>
                                        </tr>
                                       
                                    </tbody>
                                </Table>

                                {error && (
                                    <Alert variant="danger" className="mb-4" onClose={() => setError(null)} dismissible>
                                        <ExclamationTriangleFill className="me-2" />
                                        {error}
                                    </Alert>
                                )}

                                <div className="d-flex justify-content-center gap-3 pt-2">
                                    <Button
                                        variant="outline-secondary"
                                        size="lg"
                                        onClick={() => navigate('/vehicles')}
                                        className="px-4"
                                        disabled={isDeleting}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="lg"
                                        onClick={handleDelete}
                                        className="px-4 fw-medium position-relative"
                                        disabled={isDeleting}
                                    >
                                        {isDeleting ? (
                                            <>
                                                <Spinner
                                                    as="span"
                                                    animation="border"
                                                    size="sm"
                                                    role="status"
                                                    aria-hidden="true"
                                                    className="me-2"
                                                />
                                                Deleting...
                                            </>
                                        ) : (
                                            'Confirm Delete'
                                        )}
                                    </Button>
                                </div>
                            </>
                        ) : (
                            <Alert variant="danger">Vehicle not found.</Alert>
                        )}
                    </Card.Body>
                </Card>
            </div>
        </Container>
    );
};

export default DeleteVehicle;
