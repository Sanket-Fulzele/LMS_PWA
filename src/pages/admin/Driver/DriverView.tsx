// DriverView.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    Container,
    Card,
    Button,
    Badge,
    Row,
    Col,
    Spinner,
    Alert,
    ListGroup,
} from 'react-bootstrap';
import {
    PersonFill,
    TelephoneFill,
    Truck,
    ArrowLeft,
    GeoAlt,
    CalendarCheck,
    Paperclip,
    CheckCircleFill,
    FileEarmarkText,
    FilePdf,
    FileImage,
} from 'react-bootstrap-icons';
import { APIs } from '../../../services/HttpService';
import { DriverDetailsDTO } from '../../../interfaces/Driver';
import './DriverView.css';

const DriverView: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [driver, setDriver] = useState<DriverDetailsDTO | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchDriver = async () => {
            try {
                setLoading(true);
                const data = await APIs.drivers.getById(Number(id));
                setDriver(data);
            } catch (err) {
                console.error(err);
                setError('Failed to fetch driver details. Please try again later.');
            } finally {
                setLoading(false);
            }
        };
        fetchDriver();
    }, [id]);

    const getDocumentIcon = (fileName: string) => {
        const extension = fileName.split('.').pop()?.toLowerCase();
        switch (extension) {
            case 'pdf':
                return <FilePdf className="me-2 text-danger" />;
            case 'jpg':
            case 'jpeg':
            case 'png':
                return <FileImage className="me-2 text-success" />;
            default:
                return <FileEarmarkText className="me-2 text-primary" />;
        }
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center vh-75">
                <Spinner animation="grow" variant="primary" role="status">
                    <span className="visually-hidden">Loading driver details...</span>
                </Spinner>
            </div>
        );
    }

    if (error || !driver) {
        return (
            <Container className="py-5">

                <Alert variant="danger" className="shadow-sm">
                    <Alert.Heading>Oops! Something went wrong</Alert.Heading>
                    <p>{error ?? 'The driver you requested could not be found.'}</p>
                    <hr />
                    <div className="d-flex justify-content-end">
                        <Button 
                            variant="outline-danger" 
                            onClick={() => navigate('/drivers')}
                            className="d-flex align-items-center"
                        >
                            <ArrowLeft className="me-2" /> Back to Drivers
                        </Button>
                    </div>
                </Alert>
            </Container>
        );
    }

    return (
        <Container className="driver-view-container py-4 animate__animated animate__fadeIn">
            <Button

                variant="outline-secondary"
                className="mb-4 back-button d-flex align-items-center"
                onClick={() => navigate(-1)}
            >
                <ArrowLeft className="me-2" size={18} />
                Back to Drivers
            </Button>

            <Card className="shadow-lg border-0 driver-view-card">
                <Card.Header className="driver-view-header py-3">
                    <div className="d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center">
                            <div className="driver-avatar me-3">
                                <PersonFill size={28} />
                            </div>
                            <div>
                                <h4 className="mb-0 fw-bold">{driver.driverName}</h4>
                                <small className="text-muted">Driver ID: {driver.driverId}</small>
                            </div>
                        </div>
                        <Badge
                            pill
                            bg={driver.isActive ? 'success' : 'secondary'}
                            className="px-3 py-2 status-badge"
                        >
                            {driver.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                    </div>
                </Card.Header>

                <Card.Body className="pt-4">
                    <Row className="g-4 mb-4">
                        <Col md={6}>
                            <Card className="h-100 border-0 shadow-sm">
                                <Card.Body>
                                    <h6 className="text-uppercase text-muted mb-3">Contact Information</h6>
                                    <ListGroup variant="flush">
                                        <ListGroup.Item className="d-flex align-items-center border-0 py-2">
                                            <TelephoneFill className="me-3 text-primary" size={18} />
                                            <div>
                                                <small className="text-muted">Phone</small>
                                                <div className="fw-medium">{driver.phone}</div>
                                            </div>
                                        </ListGroup.Item>
                                    </ListGroup>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col md={6}>
                            <Card className="h-100 border-0 shadow-sm">
                                <Card.Body>
                                    <h6 className="text-uppercase text-muted mb-3">Vehicle Details</h6>
                                    <ListGroup variant="flush">
                                        <ListGroup.Item className="d-flex align-items-center border-0 py-2">
                                            <Truck className="me-3 text-warning" size={18} />
                                            <div>
                                                <small className="text-muted">Vehicle Number</small>
                                                <div className="fw-medium">{driver.vehicleNumber || 'Not assigned'}</div>
                                            </div>
                                        </ListGroup.Item>
                                        <ListGroup.Item className="d-flex align-items-center border-0 py-2">
                                            <CheckCircleFill className="me-3 text-success" size={18} />
                                            <div>
                                                <small className="text-muted">License Number</small>
                                                <div className="fw-medium">{driver.licenseNumber || 'Not provided'}</div>
                                            </div>
                                        </ListGroup.Item>
                                    </ListGroup>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>

                    {/* Documents Section */}
                    <Card className="border-0 shadow-sm">
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h5 className="mb-0">
                                    <Paperclip className="me-2" /> Documents
                                </h5>
                                <small className="text-muted">{driver.documents?.length || 0} files</small>
                            </div>
                            
                            {driver.documents && driver.documents.length > 0 ? (
                                <div className="document-grid">
                                    {driver.documents.map((doc:any, idx:any) => (
                                        <div key={idx} className="document-card">
                                            <div className="document-icon">
                                                {getDocumentIcon(doc.name)}
                                            </div>
                                            <div className="document-info">
                                                <div className="document-name">{doc.name}</div>
                                                <small className="text-muted">
                                                    {new URL(doc.url).pathname.split('/').pop()}
                                                </small>
                                            </div>
                                            <a
                                                href={doc.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn btn-sm btn-outline-primary view-btn"
                                            >
                                                View
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-4">
                                    <FileEarmarkText size={48} className="text-muted mb-3" />
                                    <p className="text-muted">No documents uploaded yet</p>
                                    <Link to={`/drivers/edit/${driver.driverId}`} className="btn btn-sm btn-outline-primary">
                                        Upload Documents
                                    </Link>
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </Card.Body>

                <Card.Footer className="bg-transparent border-0 d-flex justify-content-between">
                    <Button 
                        variant="outline-secondary" 
                        onClick={() => navigate(-1)}
                        className="px-4"
                    >
                        Cancel
                    </Button>
                    <Link to={`/drivers/edit/${driver.driverId}`}>
                        <Button size="sm" variant="primary" className="">
                            Edit Driver Profile
                        </Button>
                    </Link>
                </Card.Footer>
            </Card>
        </Container>
    );
};

export default DriverView;