// SupplierEdit.tsx
import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container, Card, Form, Button, FloatingLabel, Alert,
  Badge, Col, Row, Spinner, Modal
} from 'react-bootstrap';
import {
  PersonFill, ArrowLeft, CheckCircleFill, GeoAlt,
  Building, Image, Paperclip, Truck, BoxArrowInDown
} from 'react-bootstrap-icons';
import { APIs } from '../../../services/HttpService';
import { SupplierDetailsDTO } from '../../../interfaces/Supplier';
import './SupplierEdit.css';
import { IAddress } from '../../../interfaces/Address';
import { User } from '../../../interfaces/User';

type AddressSection = 'primaryAddress' | 'supplierAddress' | 'pickUpAddress' | 'deliverAddress';

const SupplierEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [supplier, setSupplier] = useState<SupplierDetailsDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [documents, setDocuments] = useState<File[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const docsInputRef = useRef<HTMLInputElement>(null);

  // Address modal state
  const [showAddressModal, setShowAddressModal] = useState<null | AddressSection>(null);
  const [allAddresses, setAllAddresses] = useState<IAddress[]>([]);

  // Fetch supplier details
  useEffect(() => {
    const fetchSupplier = async () => {
      try {
        if (!id) return;
        const data = await APIs.supplier.getById(Number(id));
        setSupplier(data);
      } catch (err) {
        setError('Failed to load supplier details');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSupplier();
  }, [id]);

  useEffect(() => {
    if (showAddressModal !== null) {
      console.log("showAddressModal", showAddressModal);

      APIs.address.getAll()
        .then(setAllAddresses)
        .catch(() => setAllAddresses([]));
    }
  }, [showAddressModal]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSupplier(prev => prev ? { ...prev, [name]: value } : null);
  };

  const handleAddressChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    section: AddressSection
  ) => {
    const { name, value } = e.target;
    setSupplier(prev =>
      prev ? {
        ...prev,
        [section]: { ...(prev[section] ?? {}), [name]: value } as IAddress
      } : null
    );
  };

  const handleStatusToggle = () => {
    setSupplier(prev =>
      prev ? { ...prev, isActive: !prev.isActive } : null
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

  const removeDocument = (index: number) => {
    setDocuments(docs => docs.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplier) return;

    try {
      setLoading(true);

      //  1. Fetch supplier details to get userId
      const supplierDetails = await APIs.supplier.getById(supplier.supplierId);
      const userId = supplierDetails.userId;
      if (!userId) throw new Error('User ID not found for this supplier');

      //  2. Prepare User object from Supplier
      const userToUpdate: User = {
        userId: userId,
        username: supplier.supplierName || '',      // assuming supplier has `name`
        passwordHash: '',                   // keep blank if not updating password
        email: supplier.email || '',
        phone: supplier.phone || '',
        isActive: true,                     // or supplier.isActive if available
        roles: [3],  // default role or from supplierDetails
        primaryAddressId: supplier.primaryAddress?.addressId,
        billingAddressId: supplier.supplierAddress?.addressId,
        pickUpAddressId: supplier.pickUpAddress?.addressId,
        deliverAddressId: supplier.deliverAddress?.addressId,
        profileImage: null,                 // keep as null unless updating
      };

      //  3. Update User
      await APIs.users.update(userToUpdate);

      //  4. Prepare FormData for Supplier update
      const formData = new FormData();
      Object.entries(supplier).forEach(([key, value]) => {
        if (typeof value === 'object') {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, String(value ?? ''));
        }
      });

      if (profilePicture) {
        formData.append('profilePicture', profilePicture);
      }

      documents.forEach((doc, index) => {
        formData.append(`documents[${index}]`, doc);
      });

      //  5. Update Supplier
      await APIs.supplier.update(supplier);

      setShowSuccess(true);
      setTimeout(() => navigate('/supplier'), 1500);
    } catch (err) {
      console.error('Update failed:', err);
      setError('Failed to update supplier');
    } finally {
      setLoading(false);
    }
  };


  // Address selection handler for modal
  const handleAddressSelect = (section: AddressSection, addr: IAddress) => {
    setSupplier(prev =>
      prev
        ? {
          ...prev,
          [section]: { ...addr },
          ...(section === 'primaryAddress' && { primaryAddressId: addr.addressId }),
          ...(section === 'supplierAddress' && { supplierAddressId: addr.addressId }),
          ...(section === 'pickUpAddress' && { pickUpAddressId: addr.addressId }),
          ...(section === 'deliverAddress' && { deliverAddressId: addr.addressId }),
        }
        : null
    );
    setShowAddressModal(null);
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="grow" variant="primary" />
        <p className="mt-3 text-muted">Loading supplier details...</p>
      </div>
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
            Go Back
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="supplier-edit-container py-4">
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
                {profilePicture ? (
                  <img
                    src={URL.createObjectURL(profilePicture)}
                    alt="Preview"
                    className="img-fluid rounded-circle"
                    style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                  />
                ) : supplier.profilePictureUrl ? (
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
                <h3 className="mb-0 fw-bold">Edit Supplier</h3>
                <small className="text-muted">ID: #{supplier.supplierId}</small>
              </div>
            </div>
            <div className="d-flex align-items-center">
              <Badge
                bg={supplier.isActive ? 'success' : 'secondary'}
                className="me-3 py-2 px-3 status-badge"
                pill
              >
                {supplier.isActive ? 'ACTIVE' : 'INACTIVE'}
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
                <p className="mb-0 small">{supplier.supplierName} has been updated successfully.</p>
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
                      ) : supplier.profilePictureUrl ? (
                        <img
                          src={supplier.profilePictureUrl}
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
                      <Button
                        variant="primary"
                        onClick={() => fileInputRef.current?.click()}
                        className="mb-2"
                      >
                        {profilePicture || supplier.profilePictureUrl ? 'Change Picture' : 'Upload Picture'}
                      </Button>
                      {(profilePicture || supplier.profilePictureUrl) && (
                        <Button
                          variant="outline-danger"
                          className="ms-2"
                          onClick={() => {
                            setProfilePicture(null);
                            if (supplier) {
                              setSupplier({ ...supplier, profilePictureUrl: '' });
                            }
                          }}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>
                </Col>

                <Col md={6}>
                  <FloatingLabel controlId="supplierName" label="Supplier Name" className="mb-3">
                    <Form.Control
                      type="text"
                      name="supplierName"
                      value={supplier.supplierName || ''}
                      onChange={handleChange}
                      required
                    />
                  </FloatingLabel>

                  <FloatingLabel controlId="contactName" label="Contact Person" className="mb-3">
                    <Form.Control
                      type="text"
                      name="contactName"
                      value={supplier.contactName || ''}
                      onChange={handleChange}
                    />
                  </FloatingLabel>
                </Col>
              </Row>

              <Row className="g-3">
                <Col md={6}>
                  <FloatingLabel controlId="email" label="Email" className="mb-3">
                    <Form.Control
                      type="email"
                      name="email"
                      value={supplier.email || ''}
                      onChange={handleChange}
                    />
                  </FloatingLabel>
                </Col>

                <Col md={6}>
                  <FloatingLabel controlId="phone" label="Phone Number" className="mb-3">
                    <Form.Control
                      type="tel"
                      name="phone"
                      value={supplier.phone || ''}
                      onChange={handleChange}
                    />
                  </FloatingLabel>
                </Col>

                <Col md={6}>
                  <FloatingLabel controlId="gstin" label="GSTIN" className="mb-3">
                    <Form.Control
                      type="text"
                      name="gstin"
                      value={supplier.gstin || ''}
                      onChange={handleChange}
                    />
                  </FloatingLabel>
                </Col>
              </Row>
            </div>

            {/* Address Sections */}
            <div className="address-sections mb-4">
              <h4 className="mb-4 text-primary">
                <GeoAlt className="me-2" /> Address Information
              </h4>

              {(['primaryAddress', 'supplierAddress', 'pickUpAddress', 'deliverAddress'] as AddressSection[]).map((section) => (
                <Card key={section} className="mb-4 border-0 shadow-sm">
                  <Card.Header className="bg-white d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center">
                      {
                        section === 'primaryAddress' ? (
                          <GeoAlt className="me-2 text-primary" />
                        ) : section === 'supplierAddress' ? (
                          <Building className="me-2 text-primary" />
                        ) : section === 'pickUpAddress' ? (
                          <BoxArrowInDown className="me-2 text-primary" />
                        ) : (
                          <Truck className="me-2 text-primary" />
                        )}
                      <h5 className="mb-0">
                        {
                          section === 'primaryAddress'
                            ? 'Primary Address'
                            : section === 'supplierAddress'
                              ? 'Supplier Address'
                              : section === 'pickUpAddress'
                                ? 'Pickup Address'
                                : 'Delivery Address'}
                      </h5>
                    </div>

                    <div className="d-flex gap-2">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => window.open('/address', '_blank')}
                      >
                        Add Address
                      </Button>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => setShowAddressModal(section)}
                      >
                        Select from existing
                      </Button>
                    </div>
                  </Card.Header>
                  <Card.Body>
                    <Row className="g-3">
                      {['addressLine1', 'addressLine2', 'city', 'state', 'pincode', 'country', 'landmark'].map((field) => (
                        <Col md={field === 'addressLine1' || field === 'addressLine2' ? 12 : 6} key={field}>
                          <FloatingLabel
                            controlId={`${section}-${field}`}
                            label={field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                          >
                            <Form.Control
                              type="text"
                              name={field}
                              value={supplier[section]?.[field as keyof IAddress] || ''}
                              onChange={(e) => handleAddressChange(e, section)}
                              disabled
                            />
                          </FloatingLabel>
                        </Col>
                      ))}
                    </Row>
                  </Card.Body>
                </Card>
              ))}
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
                        onClick={() => removeDocument(index)}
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
                  <h4 className="mb-1 text-primary">Supplier Status</h4>
                  <p className="mb-0 small text-muted">
                    {supplier.isActive
                      ? 'This supplier is currently active and visible in the system'
                      : 'This supplier is inactive and hidden from the system'}
                  </p>
                </div>
                <Form.Check
                  type="switch"
                  id="statusSwitch"
                  label={supplier.isActive ? 'Active' : 'Inactive'}
                  checked={supplier.isActive}
                  onChange={handleStatusToggle}
                  className="status-switch"
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="form-actions border-top pt-4">
              <div className="d-flex justify-content-end gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  className="submit-button"
                >
                  Update Supplier
                </Button>
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => navigate(-1)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </Form>
        </Card.Body>
      </Card>

      {/* Address Selection Modal */}
      <Modal show={!!showAddressModal} onHide={() => setShowAddressModal(null)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Select Address</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: '60vh', overflowY: 'auto' }}>
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light sticky-top bg-white">
                <tr>
                  <th></th>
                  <th>Address Line 1</th>
                  <th>Address Line 2</th>
                  <th>City</th>
                  <th>State</th>
                  <th>Pincode</th>
                  <th>Country</th>
                </tr>
              </thead>
              <tbody>
                {allAddresses.map(addr => (
                  <tr
                    key={addr.addressId}
                    className={supplier?.[showAddressModal!]?.addressId === addr.addressId ? 'table-primary' : ''}
                    onClick={() => handleAddressSelect(showAddressModal!, addr)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td>
                      <Form.Check
                        type="radio"
                        checked={supplier?.[showAddressModal!]?.addressId === addr.addressId}
                        readOnly
                      />
                    </td>
                    <td>{addr.addressLine1}</td>
                    <td>{addr.addressLine2 || '-'}</td>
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

          <Button
            size="sm"
            variant="primary"
            onClick={() => {
              if (showAddressModal && supplier?.[showAddressModal]) {
                handleAddressSelect(showAddressModal, supplier[showAddressModal]!);
              }
            }}
            disabled={!supplier?.[showAddressModal!]}
          >
            Select Address
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setShowAddressModal(null)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default SupplierEdit;