// src/components/Supplier/SupplierView.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Card, Row, Col, Button, Spinner, Alert, Badge
} from 'react-bootstrap';
import {
  ArrowLeft, PersonFill, TelephoneFill, EnvelopeFill,
  GeoAlt, BoxSeam, Truck, PencilSquare, GeoFill, CreditCardFill
} from 'react-bootstrap-icons';
import { APIs } from '../../services/HttpService';
import { IAddress } from '../../interfaces/Address';
import './SupplierProfile.css';
import { User } from '../../interfaces/User';

const SupplierProfile: React.FC = () => {
  const navigate = useNavigate();

  const [userData, setUserData] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Address states
  const [primaryAddress, setPrimaryAddress] = useState<IAddress | null>(null);
  const [billingAddress, setBillingAddress] = useState<IAddress | null>(null);
  const [pickupAddress, setPickupAddress] = useState<IAddress | null>(null);
  const [deliveryAddress, setDeliveryAddress] = useState<IAddress | null>(null);

  useEffect(() => {
    const fetchSupplierAndAddresses = async () => {
      try {
        setLoading(true);
        const userRes = await APIs.auth.myDetails();
        const userId = userRes?.data?.user?.userId;
        if (!userId) throw new Error("User not found");

        // Get supplier full data
        const alluserdata: User = await APIs.users.getById(userId);
        setUserData(alluserdata);

        // Fetch addresses in parallel if IDs exist
        const [
          primary,
          billing,
          pickup,
          delivery,
        ] = await Promise.all([
          alluserdata.primaryAddressId
            ? APIs.address.getById(alluserdata.primaryAddressId)
            : null,
          alluserdata.billingAddressId
            ? APIs.address.getById(alluserdata.billingAddressId)
            : null,
          alluserdata.pickUpAddressId
            ? APIs.address.getById(alluserdata.pickUpAddressId)
            : null,
          alluserdata.deliverAddressId
            ? APIs.address.getById(alluserdata.deliverAddressId)
            : null,
        ]);

        setPrimaryAddress(primary);
        setBillingAddress(billing);
        setPickupAddress(pickup);
        setDeliveryAddress(delivery);
      } catch (err) {
        console.error(err);
        setError("Failed to load details. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchSupplierAndAddresses();
  }, []);

  const renderAddressCard = (title: string, address?: IAddress | null, icon?: React.ReactNode) => (
    <Card className="mb-4 border-0 shadow-sm h-100 address-card">
      <Card.Header className="bg-white border-bottom-0 d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center">
          <span className="address-icon me-2 text-primary">{icon}</span>
          <h5 className="mb-0">{title}</h5>
        </div>
        {/* <Button variant="outline-primary" size="sm" className="rounded-pill">
          <PencilSquare size={14} className="me-1" /> Edit
        </Button> */}
      </Card.Header>
      <Card.Body className="pt-0">
        <div className="address-details">
          {address ? (
            <>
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
            </>
          ) : (
            <div className="text-muted py-3">No address information available</div>
          )}
        </div>
      </Card.Body>
    </Card>
  );

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="grow" variant="primary" size="sm" className="me-2" />
        <Spinner animation="grow" variant="success" size="sm" className="me-2" />
        <Spinner animation="grow" variant="info" size="sm" />
        <p className="mt-3 text-muted">Loading profile...</p>
      </Container>
    );
  }

  if (error || !userData) {
    return (
      <Container className="py-5">
        <Alert variant="danger" className="shadow-sm rounded-3">
          <div className="d-flex align-items-center">
            <div className="flex-grow-1">
              <Alert.Heading>Something went wrong</Alert.Heading>
              <p>{error || 'Unable to load details at this time.'}</p>
            </div>
            <Button
              variant="outline-danger"
              onClick={() => navigate(-1)}
              className="rounded-pill"
            >
              <ArrowLeft className="me-2" /> Go Back
            </Button>
          </div>
        </Alert>
      </Container>
    );
  }

  const isRoleThree =
    Array.isArray(userData.roles)
      ? userData.roles.includes(3)
      : userData.roles === 3;

  return (
    <Container className="supplier-view-container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0 text-primary">
          <PersonFill className="me-2" /> User Profile
        </h2>
        <Button
          variant="outline-secondary"
          onClick={() => navigate(-1)}
          className="rounded-pill"
        >
          <ArrowLeft className="me-2" /> Back to Dashboard
        </Button>
      </div>

      <Card className="shadow-sm border-0 rounded-4 overflow-hidden mb-4">
        <Card.Body className="p-4">
          <Row className="g-4">
            <Col md={8}>
              <div className="supplier-info-card p-4 rounded-3 bg-light border">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <h4 className="mb-0">
                    {userData.username || 'Name'}
                  </h4>
                  <Button
                    variant="outline-primary"
                    size="sm"
                    className="rounded-pill"
                    onClick={() => navigate('/profile/edit')}
                  >
                    <PencilSquare size={14} className="me-1" /> Edit Profile
                  </Button>
                </div>

                <hr className="my-3" />

                <Row className="g-3">
                  <Col md={6}>
                    <div className="info-item p-3 bg-white rounded-3 shadow-sm">
                      <div className="d-flex align-items-center mb-2">
                        <TelephoneFill className="me-2 text-primary" />
                        <h6 className="mb-0">Phone : </h6>

                        <p className="mb-0 fw-semibold">
                          {userData.phone || <span className="text-muted">Not provided</span>}
                        </p> </div>
                    </div>
                  </Col>

                  <Col md={6}>
                    <div className="info-item p-3 bg-white rounded-3 shadow-sm">
                      <div className="d-flex align-items-center mb-2">
                        <EnvelopeFill className="me-2 text-primary" />
                        <h6 className="mb-0">Email : </h6>
                        <p className="mb-0 fw-semibold">
                          {userData.email || <span className="text-muted">Not provided</span>}
                        </p>
                      </div>

                    </div>
                  </Col>
                </Row>
              </div>
            </Col>

            <Col md={4}>
              <div className="supplier-photo-container bg-light rounded-3 p-4 h-100 d-flex flex-column justify-content-center align-items-center border">
                <div className="position-relative">
                  <div
                    className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center mb-3"
                    style={{ width: '180px', height: '180px' }}
                  >
                    <PersonFill size={72} className="text-primary" />
                  </div>
                  {/* <Button
                    variant="primary"
                    size="sm"
                    className="rounded-pill position-absolute bottom-0 end-0 shadow"
                    style={{ transform: 'translate(-10px, -10px)' }}
                  >
                    Upload Photo
                  </Button> */}
                </div>
                <small className="text-muted">Profile picture</small>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {isRoleThree ? (
        <>
          {/* Primary Address - Full width row */}
          <Row className="mb-4">
            <Col xs={12}>
              {renderAddressCard('Primary Address', primaryAddress, <GeoFill className="text-primary" />)}
            </Col>
          </Row>

          {/* Other Addresses - 3 columns */}
          <Row className="g-4">
            <Col lg={4} md={6}>
              {renderAddressCard('Billing Address', billingAddress, <CreditCardFill className="text-primary" />)}
            </Col>
            <Col lg={4} md={6}>
              {renderAddressCard('Pickup Address', pickupAddress, <Truck className="text-primary" />)}
            </Col>
            <Col lg={4} md={6}>
              {renderAddressCard('Delivery Address', deliveryAddress, <Truck className="text-warning" />)}
            </Col>
          </Row>
        </>
      ) : (
        <Row>
          <Col xs={12}>
            {renderAddressCard('Primary Address', primaryAddress, <GeoFill className="text-primary" />)}
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default SupplierProfile;