import React, { useState, useRef } from 'react';
import { Driver } from '../../../interfaces/Driver';
import { Form, Button, Card, Container, Row, Col, FloatingLabel, Alert, Spinner, Accordion, Modal } from 'react-bootstrap';
import {
  PersonFill,
  TelephoneFill,
  ArrowLeft,
  CheckCircleFill,
  ShieldCheck,
  Image,
  Paperclip,
  GeoAlt,
  CreditCardFill,
  Truck,
  ExclamationTriangleFill
} from 'react-bootstrap-icons';
import { APIs } from '../../../services/HttpService';
import './DriverForm.css';
import { useNavigate } from 'react-router-dom';
import { User } from '../../../interfaces/User';
import { UserRole } from '../../../interfaces/UserRole';
import { IAddress } from '../../../interfaces/Address';
import { toast } from 'react-toastify';

const DriverForm: React.FC = () => {
  const navigate = useNavigate();
  const [driver, setDriver] = useState<Driver>({
    driverId: 0,
    driverName: '',
    phone: '',
    licenseNumber: '',
    vehicleNumber: '',
    isActive: true,
    email: '',
    primaryAddressId: 0,
    userId: 0,
    primaryAddress: {
      addressId: 0,
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      pincode: '',
      country: '',
      landmark: '',
      // addressTypeId: 1,
      // userId: 0
    }
  });

  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [documents, setDocuments] = useState<File[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [allAddresses, setAllAddresses] = useState<IAddress[]>([]);
  const [showAddressModal, setShowAddressModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const docsInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    APIs.address.getAll().then(setAllAddresses).catch(() => setAllAddresses([]));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDriver({ ...driver, [e.target.name]: e.target.value });
  };

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setDriver(prev => ({
      ...prev,
      primaryAddress: {
        ...(prev.primaryAddress ?? { addressId: 0, addressTypeId: 1, addressLine1: "", city: "", state: "", pincode: "" }),
        [name]: value,
      },
    } as Driver));

  };

  const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setProfilePicture(e.target.files[0]);
    }
  };

  const handleDocumentsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setDocuments(Array.from(e.target.files));
    }
  };

  const triggerFileInput = () => fileInputRef.current?.click();
  const triggerDocsInput = () => docsInputRef.current?.click();

  const removeDocument = (index: number) => {
    setDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddressSelect = (addr: IAddress) => {
    setDriver(prev => ({
      ...prev,
      primaryAddress: {
        ...addr,
        addressId: addr.addressId || 0, // Ensure addressId is always a number
        addressType: 1 // Ensure required fields are set
      },
      primaryAddressId: addr.addressId || 0
    }));
    setShowAddressModal(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 1. Check if user already exists
      const usersdata = await APIs.users.getAll();
      let existingUsr = usersdata.find(u => u.email === driver.email);

      let userId: number;

      if (!existingUsr) {
        // 2. Create new user
        const userToSend: User = {
          username: driver.driverName?.toString() || '',
          passwordHash: 'Password123', // default password
          email: driver.email?.toString() || '',
          phone: driver.phone?.toString() || '',
          isActive: true,
          roles: [], // roles handled separately in UserRole
          primaryAddressId: driver.primaryAddressId || 0,
        };

        userId = await APIs.users.add(userToSend);
        console.log('New User created with ID:', userId);
      } else {
        userId = existingUsr.userId!;
        console.log('Existing User found with ID:', userId);
      }

      // 3. Assign RoleId = 2
      const userRoleToSend: UserRole = {
        userRoleId: 0,
        userId: userId,
        roleId: 2
      };

      await APIs.userRoles.add(userRoleToSend);
      // console.log(UserRole assigned (RoleId: 2) for UserId: ${userId});


      // 5. Now add Driver with the UserId and AddressId
      const driverToSend = {
        ...driver,
        userId: userId,
        primaryAddressId: driver.primaryAddressId
      };

      const formData = new FormData();
      Object.entries(driverToSend).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          formData.append(key, value.toString());
        }
      });

      if (profilePicture) {
        formData.append('profilePicture', profilePicture);
      }
      documents.forEach((doc, index) => {
        formData.append(`documents[${index}]`, doc);
      });

      const result = await APIs.drivers.add(driverToSend);
      const newDriverId = result.driverId;  //  will be the actual ID now
      console.log('Driver added with ID:', newDriverId);

      // Reset form and navigate
      setSubmitted(true);
      navigate(`/drivers/edit/${newDriverId}`);
    } catch (err: any) {
      console.error('Error adding driver:', err);
      setError('Failed to add driver. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="driver-form-container py-4">
      <Row className="justify-content-center">
        <Col>
          {/* Back Button */}
          <Button
            variant="link"
            className="text-muted mb-3 back-button"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="me-2" size={18} />
            Back to Drivers
          </Button>

          <Card className="shadow-lg border-1 driver-form-card">
            <Card.Header className="driver-form-header text-dark">
              <div className="header-pattern"></div>
              <div className="header-content">
                <div className="driver-icon">
                  <PersonFill size={24} />
                </div>
                <h4 className="mb-0 fw-bold">
                  {driver.driverId ? 'Edit Driver' : 'Add New Driver'}
                </h4>
              </div>
            </Card.Header>

            <Card.Body className="p-4">
              {/* Success Alert */}
              {submitted && (
                <Alert
                  variant="success"
                  className="d-flex align-items-center border-0 shadow-sm"
                  onClose={() => setSubmitted(false)}
                  dismissible
                >
                  <CheckCircleFill className="me-2" size={20} />
                  <div>
                    <Alert.Heading className="mb-1">
                      Success! Driver added
                    </Alert.Heading>
                    <p className="mb-0 small">{driver.driverName || 'New driver'} has been saved.</p>
                  </div>
                </Alert>
              )}

              {/* Error Alert */}
              {error && (
                <Alert
                  variant="danger"
                  className="d-flex align-items-center border-0 shadow-sm"
                  onClose={() => setError(null)}
                  dismissible
                >
                  <ExclamationTriangleFill className="me-2" size={20} />
                  <div>{error}</div>
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                <Row className="g-3 mb-4">
                  {/* Profile Picture */}
                  <Col md={12}>
                    <Form.Label className="d-block fw-bold mb-3">
                      <Image className="me-2" size={18} /> Driver Photo
                    </Form.Label>
                    <div className="d-flex align-items-center">
                      <div className="profile-picture-preview me-4">
                        {profilePicture ? (
                          <img
                            src={URL.createObjectURL(profilePicture)}
                            alt="Driver preview"
                            className="img-thumbnail rounded-circle"
                            style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                          />
                        ) : (
                          <div
                            className="d-flex align-items-center justify-content-center bg-light rounded-circle"
                            style={{ width: '100px', height: '100px' }}
                          >
                            <PersonFill size={40} className="text-muted" />
                          </div>
                        )}
                      </div>
                      <div>
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleProfilePictureChange}
                          accept="image/*"
                          className="d-none"
                        />
                        <Button
                          variant="outline-primary"
                          onClick={triggerFileInput}
                          className="rounded-pill"
                        >
                          {profilePicture ? 'Change Photo' : 'Upload Photo'}
                        </Button>
                        {profilePicture && (
                          <Button
                            variant="link"
                            className="text-danger ms-2"
                            onClick={() => setProfilePicture(null)}
                          >
                            Remove
                          </Button>
                        )}
                      </div>
                    </div>
                  </Col>

                  {/* Driver Info Fields */}
                  <Col md={6}>
                    <FloatingLabel controlId="driverName" label="Full Name" className="mb-3">
                      <Form.Control
                        type="text"
                        name="driverName"
                        value={driver.driverName ?? ""}
                        onChange={handleChange}
                        required
                      />
                    </FloatingLabel>
                  </Col>
                  <Col md={6}>
                    <FloatingLabel controlId="phone" label="Phone Number" className="mb-3">
                      <Form.Control
                        type="tel"
                        name="phone"
                        value={driver.phone ?? ""}
                        onChange={handleChange}
                        required
                      />
                    </FloatingLabel>
                  </Col>
                  <Col md={6}>
                    <FloatingLabel controlId="licenseNumber" label="License Number" className="mb-3">
                      <Form.Control
                        type="text"
                        name="licenseNumber"
                        value={driver.licenseNumber ?? ""}
                        onChange={handleChange}
                        required
                      />
                    </FloatingLabel>
                  </Col>
                  <Col md={6}>
                    <FloatingLabel controlId="vehicleNumber" label="Vehicle Registration" className="mb-3">
                      <Form.Control
                        type="text"
                        name="vehicleNumber"
                        value={driver.vehicleNumber ?? ""}
                        onChange={handleChange}
                        required
                      />
                    </FloatingLabel>
                  </Col>
                  <Col md={6}>
                    <FloatingLabel controlId="email" label="Email" className="mb-3">
                      <Form.Control
                        type="email"
                        name="email"
                        value={driver.email ?? ""}
                        onChange={handleChange}
                        required
                      />
                    </FloatingLabel>
                  </Col>

                  {/* Primary Address Section */}
                  <Col md={12}>
                    <Accordion defaultActiveKey="0" className="mb-4">
                      <Accordion.Item eventKey="0" className="border-0 shadow-sm">
                        <Accordion.Header className="p-0">
                          <div className="d-flex align-items-center w-100 justify-content-between">
                            <div className="d-flex align-items-center">
                              <GeoAlt className="me-2 text-primary" />
                              <h5 className="mb-0">Primary Address</h5>
                            </div>
                          </div>
                        </Accordion.Header>
                        <Accordion.Body>
                          <div className="d-flex justify-content-end mb-3">
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => setShowAddressModal(true)}
                            >
                              Select from existing addresses
                            </Button>
                          </div>
                          <Row className="g-3">
                            <Col md={12}>
                              <FloatingLabel controlId="addressLine1" label="Address Line 1" className="mb-3">
                                <Form.Control
                                  type="text"
                                  name="addressLine1"
                                  value={driver.primaryAddress?.addressLine1 || ''}
                                  onChange={handleAddressChange}
                                  required
                                  disabled
                                />
                              </FloatingLabel>
                            </Col>
                            <Col md={12}>
                              <FloatingLabel controlId="addressLine2" label="Address Line 2" className="mb-3">
                                <Form.Control
                                  type="text"
                                  name="addressLine2"
                                  value={driver.primaryAddress?.addressLine2 || ''}
                                  onChange={handleAddressChange}
                                  disabled
                                />
                              </FloatingLabel>
                            </Col>
                            <Col md={6}>
                              <FloatingLabel controlId="city" label="City" className="mb-3">
                                <Form.Control
                                  type="text"
                                  name="city"
                                  value={driver.primaryAddress?.city || ''}
                                  onChange={handleAddressChange}
                                  required
                                  disabled
                                />
                              </FloatingLabel>
                            </Col>
                            <Col md={6}>
                              <FloatingLabel controlId="state" label="State/Province" className="mb-3">
                                <Form.Control
                                  type="text"
                                  name="state"
                                  value={driver.primaryAddress?.state || ''}
                                  onChange={handleAddressChange}
                                  required
                                  disabled
                                />
                              </FloatingLabel>
                            </Col>
                            <Col md={6}>
                              <FloatingLabel controlId="pincode" label="Postal Code" className="mb-3">
                                <Form.Control
                                  type="text"
                                  name="pincode"
                                  value={driver.primaryAddress?.pincode || ''}
                                  onChange={handleAddressChange}
                                  required
                                  disabled
                                />
                              </FloatingLabel>
                            </Col>
                            <Col md={6}>
                              <FloatingLabel controlId="country" label="Country" className="mb-3">
                                <Form.Control
                                  type="text"
                                  name="country"
                                  value={driver.primaryAddress?.country || ''}
                                  onChange={handleAddressChange}
                                  required
                                  disabled
                                />
                              </FloatingLabel>
                            </Col>
                            <Col md={12}>
                              <FloatingLabel controlId="landmark" label="Landmark (Optional)" className="mb-3">
                                <Form.Control
                                  type="text"
                                  name="landmark"
                                  value={driver.primaryAddress?.landmark || ''}
                                  onChange={handleAddressChange}
                                  disabled
                                />
                              </FloatingLabel>
                            </Col>
                          </Row>
                        </Accordion.Body>
                      </Accordion.Item>
                    </Accordion>
                  </Col>

                  {/* Documents */}
                  {/* <Col md={12}>
                    <Form.Label className="d-block fw-bold mb-3">
                      <Paperclip className="me-2" size={18} /> Driver Documents
                    </Form.Label>
                    <input
                      type="file"
                      ref={docsInputRef}
                      onChange={handleDocumentsChange}
                      multiple
                      className="d-none"
                    />
                    <Button
                      variant="outline-secondary"
                      onClick={triggerDocsInput}
                      className="mb-3 rounded-pill"
                    >
                      <Paperclip className="me-2" />
                      Add Documents
                    </Button>
                    {documents.length > 0 && (
                      <ul className="list-group mt-3">
                        {documents.map((doc, index) => (
                          <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                            {doc.name}
                            <Button
                              variant="link"
                              className="text-danger p-0"
                              onClick={() => removeDocument(index)}
                            >
                              Remove
                            </Button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Col> */}
                </Row>

                {/* Form Actions */}
                <div className="form-actions border-top pt-4 d-flex justify-content-end gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? <Spinner animation="border" size="sm" /> : 'Add Driver'}
                  </Button>
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    onClick={() => window.history.back()}
                  >
                    Cancel
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>

          {/* Info Card */}
          <Card className="mt-4 shadow-sm border-0 info-card">
            <Card.Header className="bg-light border-0 py-3">
              <h5 className="mb-0 d-flex align-items-center">
                <ShieldCheck className="me-2 text-primary" />
                Driver Requirements
              </h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <h6 className="text-primary mb-2">Documentation</h6>
                  <ul>
                    <li>Valid driver's license</li>
                    <li>Medical certificate</li>
                    <li>Background check</li>
                  </ul>
                </Col>
                <Col md={6}>
                  <h6 className="text-primary mb-2">Training</h6>
                  <ul>
                    <li>Safety training completed</li>
                    <li>Vehicle inspection certified</li>
                    <li>Annual refresher course</li>
                  </ul>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Address Selection Modal */}
      <Modal show={showAddressModal} onHide={() => setShowAddressModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Select Primary Address</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: '60vh', overflowY: 'auto' }}>
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th></th>
                  <th>Address Line 1</th>
                  <th>City</th>
                  <th>State</th>
                  <th>Postal Code</th>
                  <th>Country</th>
                </tr>
              </thead>
              <tbody>
                {allAddresses.map(addr => (
                  <tr
                    key={addr.addressId}
                    className={driver.primaryAddress?.addressId === addr.addressId ? 'table-primary' : ''}
                    onClick={() => handleAddressSelect(addr)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td>
                      <Form.Check
                        type="radio"
                        checked={driver.primaryAddress?.addressId === addr.addressId}
                        readOnly
                      />
                    </td>
                    <td>{addr.addressLine1}</td>
                    <td>{addr.city}</td>
                    <td>{addr.state}</td>
                    <td>{addr.pincode}</td>
                    <td>{addr.country || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddressModal(false)}>
            Close
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              if (driver.primaryAddress) {
                handleAddressSelect(driver.primaryAddress);
              }
            }}
            disabled={!driver.primaryAddress?.addressId}
          >
            Select Address
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default DriverForm;