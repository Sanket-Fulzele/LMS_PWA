// src/components/Supplier/SupplierView.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Container, Card, Row, Col, Button, Badge, Spinner, Alert
} from 'react-bootstrap';
import {
  ArrowLeft, PersonFill, TelephoneFill, EnvelopeFill,
  GeoAlt, PencilFill, Globe, Truck, BoxSeam
} from 'react-bootstrap-icons';
import { APIs } from '../../../services/HttpService';
import { SupplierDetailsDTO } from '../../../interfaces/Supplier';
import { IAddress } from '../../../interfaces/Address';
import './SupplierView.css';

const SupplierView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [supplier, setSupplier] = useState<SupplierDetailsDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSupplier = async () => {
      try {
        if (!id) return;
        const data = await APIs.supplier.getById(Number(id));
        setSupplier(data);
      } catch (err) {
        setError('Failed to load supplier details');
      } finally {
        setLoading(false);
      }
    };
    fetchSupplier();
  }, [id]);

  const renderAddressCard = (title: string, address?: IAddress, icon?: React.ReactNode) => (
    <Card className="mb-4 border-0 address-card">
      <Card.Header className="bg-white border-bottom-0 d-flex align-items-center">
        <span className="address-icon me-2">{icon}</span>
        <h5 className="mb-0 text-primary">{title}</h5>
      </Card.Header>
      <Card.Body className="pt-0">
        <div className="address-details">
          {address ? (
            <>
              {address.addressLine1 && <p><strong>Address:</strong> {address.addressLine1}</p>}
              {address.addressLine2 && <p>{address.addressLine2}</p>}
              <div className="d-flex flex-wrap gap-4">
                {address.city && <p><strong>City:</strong> {address.city}</p>}
                {address.state && <p><strong>State:</strong> {address.state}</p>}
                {address.pincode && <p><strong>Postal Code:</strong> {address.pincode}</p>}
                {address.country && <p><strong>Country:</strong> {address.country}</p>}
                {address.landmark && <p><strong>Landmark:</strong> {address.landmark}</p>}
              </div>
            </>
          ) : (
            <div className="text-muted">No address provided</div>
          )}
        </div>
      </Card.Body>
    </Card>
  );

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="grow" variant="primary" />
        <p className="mt-3 text-muted">Loading supplier details...</p>
      </Container>
    );
  }

  if (error || !supplier) {
    return (
      <Container className="py-5 text-center">
        <Alert variant="danger" className="shadow-sm">
          <Alert.Heading>Oops!</Alert.Heading>
          <p>{error || 'Supplier not found'}</p>
          <hr />
          <Button variant="outline-danger" onClick={() => navigate(-1)}>
            <ArrowLeft className="me-2" /> Go Back
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="supplier-view-container py-4">
      <Button
        variant="outline-secondary"
        className="mb-4 d-flex align-items-center back-button"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft className="me-2" size={18} />
        Back to Suppliers
      </Button>

      <Card className="shadow-sm border-0 rounded-3 overflow-hidden">
        <Card.Header className="bg-white py-3">
          <div className="d-flex justify-content-between align-items-center flex-wrap">
            <div className="d-flex align-items-center mb-2 mb-md-0">
              <div className="supplier-avatar bg-primary bg-opacity-10 rounded-circle me-3 d-flex align-items-center justify-content-center">
                {supplier.profilePictureUrl ? (
                  <img
                    src={supplier.profilePictureUrl}
                    alt="Profile"
                    className="img-fluid rounded-circle"
                    style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                  />
                ) : (
                  <PersonFill size={28} className="text-primary" />
                )}
              </div>
              <div>
                <h3 className="mb-0 fw-bold">{supplier.supplierName}</h3>
                <small className="text-muted">Supplier ID: #{supplier.supplierId}</small>
              </div>
            </div>
            <div className="d-flex align-items-center">
              <Badge
                bg={supplier.isActive ? 'success' : 'secondary'}
                className="me-3 py-2 px-3 status-badge"
                pill
              >
                {supplier.isActive ? 'Active' : 'Inactive'}
              </Badge>
              <Link to={`/supplier/edit/${supplier.supplierId}`}>
                <Button variant="primary" size="sm" className="edit-button">
                  <PencilFill className="me-1" /> Edit Supplier
                </Button>
              </Link>
            </div>
          </div>
        </Card.Header>

        <Card.Body className="p-4">
          <Row className="mb-4">
            <Col md={6}>
              <div className="supplier-info-card p-4 mb-4 rounded-3 bg-light">
                <h5 className="mb-4 text-primary">Contact Information</h5>
                <div className="info-item mb-3">
                  <TelephoneFill className="me-3 text-primary" />
                  <div>
                    <small className="text-muted">Phone</small>
                    <p className="mb-0 fw-semibold">{supplier.phone || 'Not provided'}</p>
                  </div>
                </div>
                <div className="info-item mb-3">
                  <EnvelopeFill className="me-3 text-primary" />
                  <div>
                    <small className="text-muted">Email</small>
                    <p className="mb-0 fw-semibold">{supplier.email || 'Not provided'}</p>
                  </div>
                </div>
                <div className="info-item mb-3">
                  <PersonFill className="me-3 text-primary" />
                  <div>
                    <small className="text-muted">Contact Person</small>
                    <p className="mb-0 fw-semibold">{supplier.contactName || 'Not provided'}</p>
                  </div>
                </div>
                <div className="info-item">
                  <Globe className="me-3 text-primary" />
                  <div>
                    <small className="text-muted">GSTIN</small>
                    <p className="mb-0 fw-semibold">{supplier.gstin || 'Not provided'}</p>
                  </div>
                </div>
              </div>
            </Col>
            <Col md={6}>
              <div className="supplier-photo-container bg-light rounded-3 p-4 h-100 d-flex flex-column justify-content-center align-items-center">
                {supplier.profilePictureUrl ? (
                  <img
                    src={supplier.profilePictureUrl}
                    alt="Profile"
                    className="img-fluid rounded-circle shadow-sm mb-3"
                    style={{ width: '180px', height: '180px', objectFit: 'cover' }}
                  />
                ) : (
                  <div className="d-flex flex-column align-items-center">
                    <div
                      className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center mb-3"
                      style={{ width: '180px', height: '180px' }}
                    >
                      <PersonFill size={72} className="text-primary" />
                    </div>
                    <small className="text-muted">No profile image</small>
                  </div>
                )}
              </div>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              {renderAddressCard(
                "Primary Address",
                supplier.primaryAddress,
                <GeoAlt size={20} className="text-primary" />
              )}
            </Col>
          </Row>

          <h4 className="mb-4 text-primary">Address Information</h4>

          <Row>
            <Col md={6}>
              {renderAddressCard(
                "Supplier Address",
                supplier.supplierAddress,
                <GeoAlt size={20} className="text-primary" />
              )}
            </Col>
            <Col md={6}>
              {renderAddressCard(
                "Pickup Address",
                supplier.pickUpAddress,
                <Truck size={20} className="text-primary" />
              )}
            </Col>
            <Col md={6}>
              {renderAddressCard(
                "Delivery Address",
                supplier.deliverAddress,
                <BoxSeam size={20} className="text-primary" />
              )}
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default SupplierView;