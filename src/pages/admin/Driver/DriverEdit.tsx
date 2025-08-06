import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container, Card, Form, Button, FloatingLabel, Alert,
  Badge, Col, Row, Spinner, Modal
} from 'react-bootstrap';
import {
  PersonFill, ArrowLeft, CheckCircleFill, GeoAlt,
  Image, Paperclip, Truck
} from 'react-bootstrap-icons';
import { APIs } from '../../../services/HttpService';
import { Driver, DriverDetailsDTO } from '../../../interfaces/Driver';
import './DriverEdit.css';
import { IAddress } from '../../../interfaces/Address';
import { User } from '../../../interfaces/User';

type AddressSection = 'primaryAddress';

const DriverEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [driver, setDriver] = useState<DriverDetailsDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [documents, setDocuments] = useState<File[]>([]);
  const [removedDocuments, setRemovedDocuments] = useState<string[]>([]);
  const [allAddresses, setAllAddresses] = useState<IAddress[]>([]);
  const [showAddressModal, setShowAddressModal] = useState<null | AddressSection>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const docsInputRef = useRef<HTMLInputElement>(null);

  // Load driver and addresses
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // 1. Fetch driver
        const driverData = await APIs.drivers.getById(Number(id));

        // 2. Fetch all addresses (for dropdowns or selection)
        const addresses = await APIs.address.getAll();

        // 3. Fetch primary address if not already included
        let primaryAddress = driverData.primaryAddress;
        if (!primaryAddress && driverData.primaryAddressId) {
          primaryAddress = await APIs.address.getById(driverData.primaryAddressId);
        }

        if (!primaryAddress) {
          primaryAddress = {
            addressId: 0,
            addressLine1: '',
            addressLine2: '',
            city: '',
            state: '',
            pincode: '',
            country: '',
            landmark: '',
          };
        }

        setDriver({
          ...driverData,
          primaryAddress,
        });

        setAllAddresses(addresses);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load driver details.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);



  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!driver) return;
    const { name, value } = e.target;
    setDriver({ ...driver, [name]: value });
  };

  const handleAddressChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    section: AddressSection
  ) => {
    const { name, value } = e.target;
    setDriver(prev =>
      prev ? {
        ...prev,
        [section]: { ...(prev[section] ?? {}), [name]: value } as IAddress
      } : null
    );
  };

  const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setProfilePicture(e.target.files[0]);
    }
  };

  const handleDocumentsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setDocuments([...documents, ...Array.from(e.target.files)]);
    }
  };

  const removeDocument = (index: number, isNew: boolean) => {
    if (!driver) return;
    if (isNew) {
      setDocuments(prev => prev.filter((_, i) => i !== index));
    } else if (driver.documents) {
      setRemovedDocuments(prev => [...prev, driver.documents[index].url]);
      const updatedDocs = driver.documents.filter((_: any, i: any) => i !== index);
      setDriver({ ...driver, documents: updatedDocs });
    }
  };

  const handleStatusToggle = () => {
    setDriver(prev =>
      prev ? { ...prev, status: prev.status === 'active' ? 'inactive' : 'active' } : null
    );
  };
  const mapDtoToDriver = (dto: DriverDetailsDTO): Driver => ({
    driverId: dto.driverId,
    driverName: dto.driverName ?? '', // replace null with ''
    phone: dto.phone ?? '',
    licenseNumber: dto.licenseNumber ?? '',
    vehicleNumber: dto.vehicleNumber ?? '',
    isActive: dto.isActive,
    email: dto.email ?? '',
    primaryAddressId: dto.primaryAddressId ?? null,
    userId: dto.userId ?? null,
    primaryAddress: dto.primaryAddress ?? {} as IAddress, // fallback to empty object
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driver) return;

    setSubmitting(true);
    setError(null);

    try {
      // Convert DriverDetailsDTO -> Driver
      const driverForUpdate: Driver = mapDtoToDriver(driver);

      if (driver.userId) {
        const userToUpdate: User = {
          userId: driver.userId,
          username: driver.driverName || '',
          passwordHash: '',
          email: driver.email || '',
          phone: driver.phone || '',
          isActive: driver.status === 'active',
          roles: [2],
          primaryAddressId: driver.primaryAddressId || 0,
        };

        await APIs.users.update(userToUpdate);
      }

      // Call update with mapped object
      const result = await APIs.drivers.update(driverForUpdate);

      if (result) {
        setShowSuccess(true);
        setTimeout(() => navigate('/drivers'), 1500);
      } else {
        setTimeout(() => navigate('/drivers'), 1000);

        // throw new Error('Driver update failed: No result returned');
      }
    } catch (err: any) {
      console.error('Error updating driver:', err);
      setError(err.message || 'Failed to update driver. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };


  // Address selection handler for modal
  const handleAddressSelect = (section: AddressSection, addr: IAddress) => {
    setDriver(prev =>
      prev
        ? {
          ...prev,
          [section]: { ...addr },
          ...(section === 'primaryAddress' && { primaryAddressId: addr.addressId }),
        }
        : null
    );
    setShowAddressModal(null);
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="grow" variant="primary" />
        <p className="mt-3 text-muted">Loading driver details...</p>
      </div>
    );
  }

  if (error || !driver) {
    return (
      <Container className="py-5 text-center">
        <Alert variant="danger" className="shadow-sm">
          <Alert.Heading>Oops!</Alert.Heading>
          <p>{error || 'Driver not found'}</p>
          <hr />
          <Button variant="outline-danger" onClick={() => navigate(-1)}>
            Go Back
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="driver-edit-container py-4">
      <Button
        variant="outline-secondary"
        className="mb-4 d-flex align-items-center back-button"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft className="me-2" size={18} />
        Back to Drivers
      </Button>

      <Card className="shadow-sm border-0 rounded-3 overflow-hidden">
        <Card.Header className="bg-white py-3">
          <div className="d-flex justify-content-between align-items-center flex-wrap">
            <div className="d-flex align-items-center mb-2 mb-md-0">
              <div className="driver-avatar bg-primary bg-opacity-10 rounded-circle me-3 d-flex align-items-center justify-content-center">
                {profilePicture ? (
                  <img
                    src={URL.createObjectURL(profilePicture)}
                    alt="Preview"
                    className="img-fluid rounded-circle"
                    style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                  />
                ) : driver.profilePictureUrl ? (
                  <img
                    src={driver.profilePictureUrl}
                    alt="Profile"
                    className="img-fluid rounded-circle"
                    style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                  />
                ) : (
                  <PersonFill size={28} className="text-primary" />
                )}
              </div>
              <div>
                <h3 className="mb-0 fw-bold">Edit Driver</h3>
                <small className="text-muted">ID: #{driver.driverId}</small>
              </div>
            </div>
            <div className="d-flex align-items-center">
              <Badge
                bg={driver.status === 'active' ? 'success' : 'secondary'}
                className="me-3 py-2 px-3 status-badge"
                pill
              >
                {driver.status === 'active' ? 'ACTIVE' : 'INACTIVE'}
              </Badge>
            </div>
          </div>
        </Card.Header>

        <Card.Body className="p-4">
          {showSuccess && (
            <Alert
              variant="success"
              className="d-flex align-items-center border-0 shadow-sm"
              onClose={() => setShowSuccess(false)}
              dismissible
            >
              <CheckCircleFill className="me-2" size={20} />
              <div>
                <Alert.Heading className="mb-1">Success!</Alert.Heading>
                <p className="mb-0 small">{driver.driverName} has been updated successfully.</p>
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
            {/* Profile Section */}
            <div className="profile-section mb-4 p-4 bg-light rounded-3">
              <h4 className="mb-4 text-primary">
                <PersonFill className="me-2" /> Profile Information
              </h4>

              <Row className="g-3">
                <Col md={6}>
                  <div className="d-flex align-items-center mb-3">
                    <div className="profile-picture-preview me-4">
                      {profilePicture ? (
                        <img
                          src={URL.createObjectURL(profilePicture)}
                          alt="Preview"
                          className="img-thumbnail rounded-circle shadow-sm"
                          style={{ width: '120px', height: '120px', objectFit: 'cover' }}
                        />
                      ) : driver.profilePictureUrl ? (
                        <img
                          src={driver.profilePictureUrl}
                          alt="Profile"
                          className="img-thumbnail rounded-circle shadow-sm"
                          style={{ width: '120px', height: '120px', objectFit: 'cover' }}
                        />
                      ) : (
                        <div className="d-flex align-items-center justify-content-center bg-primary bg-opacity-10 rounded-circle shadow-sm"
                          style={{ width: '120px', height: '120px' }}>
                          <PersonFill size={48} className="text-primary" />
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
                      {/* <Button
                        variant="primary"
                        onClick={() => fileInputRef.current?.click()}
                        className="mb-2"
                      >
                        {profilePicture || driver.profilePictureUrl ? 'Change Picture' : 'Upload Picture'}
                      </Button> */}
                      {(profilePicture || driver.profilePictureUrl) && (
                        <Button
                          variant="outline-danger"
                          className="ms-2"
                          onClick={() => {
                            setProfilePicture(null);
                            setDriver({ ...driver, profilePictureUrl: '' });
                          }}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>
                </Col>

                <Col md={6}>
                  <FloatingLabel controlId="driverName" label="Full Name" className="mb-3">
                    <Form.Control
                      type="text"
                      name="driverName"
                      value={driver.driverName || ''}
                      onChange={handleChange}
                      required
                    />
                  </FloatingLabel>

                  <FloatingLabel controlId="email" label="Email" className="mb-3">
                    <Form.Control
                      type="email"
                      name="email"
                      value={driver.email || ''}
                      onChange={handleChange}
                      required
                      disabled
                    />
                  </FloatingLabel>
                </Col>
              </Row>

              <Row className="g-3">
                <Col md={6}>
                  <FloatingLabel controlId="phone" label="Phone Number" className="mb-3">
                    <Form.Control
                      type="tel"
                      name="phone"
                      value={driver.phone || ''}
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
                      value={driver.licenseNumber || ''}
                      onChange={handleChange}
                      required
                    />
                  </FloatingLabel>
                </Col>

                <Col md={6}>
                  <FloatingLabel controlId="vehicleNumber" label="Vehicle Number" className="mb-3">
                    <Form.Control
                      type="text"
                      name="vehicleNumber"
                      value={driver.vehicleNumber || ''}
                      onChange={handleChange}
                      required
                    />
                  </FloatingLabel>
                </Col>
              </Row>
            </div>

            {/* Address Section */}
            <div className="address-section mb-4">
              <h4 className="mb-4 text-primary">
                <GeoAlt className="me-2" /> Address Information
              </h4>

              <Card className="mb-4 border-0 shadow-sm">
                <Card.Header className="bg-white d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center">
                    <GeoAlt className="me-2 text-primary" />
                    <h5 className="mb-0">Primary Address</h5>
                  </div>
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={() => setShowAddressModal('primaryAddress')}
                  >
                    Select from existing
                  </Button>
                </Card.Header>
                <Card.Body>
                  <Row className="g-3">
                    {['addressLine1', 'addressLine2', 'city', 'state', 'pincode', 'country', 'landmark'].map((field) => (
                      <Col md={field === 'addressLine1' || field === 'addressLine2' ? 12 : 6} key={field}>
                        <FloatingLabel
                          controlId={`primaryAddress-${field}`}
                          label={field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        >
                          <Form.Control
                            type="text"
                            name={field}
                            value={driver.primaryAddress?.[field as keyof IAddress] || ''}
                            onChange={(e) => handleAddressChange(e, 'primaryAddress')}
                            required={field !== 'addressLine2' && field !== 'landmark'}
                            disabled
                          />
                        </FloatingLabel>
                      </Col>
                    ))}
                  </Row>
                </Card.Body>
              </Card>
            </div>

            {/* Documents Section */}
            {/* <div className="documents-section mb-4 p-4 bg-light rounded-3">
              <h4 className="mb-4 text-primary">
                <Paperclip className="me-2" /> Supporting Documents
              </h4>

              <input
                type="file"
                ref={docsInputRef}
                onChange={handleDocumentsChange}
                multiple
                className="d-none"
              />

              <Button
                variant="primary"
                onClick={() => docsInputRef.current?.click()}
                className="mb-3"
              >
                Add Documents
              </Button>

              {driver.documents?.length > 0 && (
                <div className="documents-list mt-3">
                  {driver.documents.map((doc: any, index: number) => (
                    <div key={index} className="document-item d-flex justify-content-between align-items-center p-3 bg-white rounded-3 mb-2 shadow-sm">
                      <div className="d-flex align-items-center">
                        <Paperclip className="me-2 text-muted" />
                        <span>{doc.name}</span>
                        <a href={doc.url} target="_blank" rel="noreferrer" className="ms-2 small">(View)</a>
                      </div>
                      <Button
                        variant="link"
                        className="text-danger p-0"
                        onClick={() => removeDocument(index, false)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {documents.length > 0 && (
                <div className="documents-list mt-3">
                  {documents.map((doc, index) => (
                    <div key={index} className="document-item d-flex justify-content-between align-items-center p-3 bg-white rounded-3 mb-2 shadow-sm">
                      <div className="d-flex align-items-center">
                        <Paperclip className="me-2 text-muted" />
                        <span>{doc.name}</span>
                      </div>
                      <Button
                        variant="link"
                        className="text-danger p-0"
                        onClick={() => removeDocument(index, true)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div> */}

            {/* Status Section */}
            <div className="status-section mb-4 p-4 bg-light rounded-3">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <h4 className="mb-1 text-primary">Driver Status</h4>
                  <p className="mb-0 small text-muted">
                    {driver.status === 'active'
                      ? 'This driver is currently active and visible in the system'
                      : 'This driver is inactive and hidden from the system'}
                  </p>
                </div>
                <Form.Check
                  type="switch"
                  id="statusSwitch"
                  label={driver.status === 'active' ? 'Active' : 'Inactive'}
                  checked={driver.status === 'active'}
                  onChange={handleStatusToggle}
                  className="status-switch"
                />
              </div>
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
                  disabled={submitting}
                >
                  {submitting ? 'Updating...' : 'Update Driver'}
                </Button>
              </div>
            </div>
          </Form>
        </Card.Body>
      </Card>

      {/* Address Selection Modal */}
      <Modal show={!!showAddressModal} onHide={() => setShowAddressModal(null)} size="lg">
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
                    onClick={() => handleAddressSelect('primaryAddress', addr)}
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
          <Button variant="secondary" onClick={() => setShowAddressModal(null)}>
            Close
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              if (showAddressModal && driver?.primaryAddress) {
                handleAddressSelect(showAddressModal, driver.primaryAddress);
              }
            }}
            disabled={!driver?.primaryAddress?.addressId}
          >
            Select Address
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default DriverEdit;