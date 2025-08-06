// src/components/Supplier/SupplierForm.tsx
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Form, Button, Card, Container, Row, Col,
  FloatingLabel, Alert, Spinner, Badge,
  Modal, Accordion
} from 'react-bootstrap';
import {
  PersonFill, TelephoneFill, ArrowLeft, CheckCircleFill,
  ShieldCheck, Image, Paperclip, Building, Truck, BoxArrowInDown,
  GeoAlt
} from 'react-bootstrap-icons';
import { SupplierDetailsDTO } from '../../../interfaces/Supplier';
import { APIs } from '../../../services/HttpService';
import { IAddress } from '../../../interfaces/Address';
import './SupplierForm.css';
import { paste } from '@testing-library/user-event/dist/paste';
import { User } from '../../../interfaces/User';
import { UserRole } from '../../../interfaces/UserRole';

const SupplierForm: React.FC = () => {
  const navigate = useNavigate();

  const [supplier, setSupplier] = useState<SupplierDetailsDTO>({
    profilePictureUrl: '',
    supplierId: 0,
    userId: 0,
    supplierName: '',
    contactName: '',
    email: '',
    phone: '',
    gstin: '',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    primaryAddressId: 0,
    supplierAddressId: 0,
    pickUpAddressId: 0,
    deliverAddressId: 0,
    primaryAddress: { addressId: 0, addressLine1: '', city: '', state: '', pincode: '' },
    supplierAddress: { addressId: 0, addressLine1: '', city: '', state: '', pincode: '' },
    pickUpAddress: { addressId: 0, addressLine1: '', city: '', state: '', pincode: '' },
    deliverAddress: { addressId: 0, addressLine1: '', city: '', state: '', pincode: '' },
    deliveryContactPhone: '',
    requestedPickupDate: '',
    requestedTimeSlot: '',
    deliveryEstimate: '',
    deliveryContactName: '',
  });

  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [documents, setDocuments] = useState<File[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [showAddressModal, setShowAddressModal] = useState<null | 'primaryAddress' | 'supplierAddress' | 'pickUpAddress' | 'deliverAddress'>(null);
  const [allAddresses, setAllAddresses] = useState<IAddress[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const docsInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    APIs.address.getAll().then(setAllAddresses).catch(() => setAllAddresses([]));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setSupplier({ ...supplier, [e.target.name]: e.target.value });
  };

  type AddressSection = 'primaryAddress' | 'supplierAddress' | 'pickUpAddress' | 'deliverAddress';
  const handleAddressChange = (
    section: AddressSection,
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setSupplier((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] ?? {}),
        [name]: value,
      },
    }));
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

  const triggerFileInput = () => fileInputRef.current?.click();
  const triggerDocsInput = () => docsInputRef.current?.click();

  const removeDocument = (index: number) => {
    const newDocs = [...documents];
    newDocs.splice(index, 1);
    setDocuments(newDocs);
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    setLoading(true);
    const formData = new FormData();

    // Prepare supplier data object
    const supplierToSend = {
      ...supplier,
      primaryAddressId: supplier.primaryAddress?.addressId || 0,
      supplierAddressId: supplier.supplierAddress?.addressId || 0,
      pickUpAddressId: supplier.pickUpAddress?.addressId || 0,
      deliverAddressId: supplier.deliverAddress?.addressId || 0,
    };

    let userId: number;

    // 1. Check if user already exists
    const usersdata = await APIs.users.getAll();
    let existingUsr = usersdata.find(u => u.email === supplier.email);

    if (!existingUsr) {
      // 2. Create new user
      const userToSend: User = {
        username: supplier.supplierName?.toString() || '',
        passwordHash: 'Password123', // default password
        email: supplier.email?.toString() || '',
        phone: supplier.phone?.toString() || '',
        isActive: true,
        roles: [3],
        primaryAddressId: supplier.primaryAddress?.addressId || 0,
        billingAddressId: supplier.supplierAddress?.addressId || 0,
        pickUpAddressId: supplier.pickUpAddress?.addressId || 0,
        deliverAddressId: supplier.deliverAddress?.addressId || 0,
      };

      console.log('Creating new user with data:', userToSend);

      userId = await APIs.users.add(userToSend);

      console.log('New User created with ID:', userId);
    } else {
      userId = existingUsr.userId!;
      console.log('Existing User found with ID:', userId);
    }

    // 3. Assign roleId 3 to the user
    const userRoleToSend: UserRole = {
      userId: userId,
      roleId: 3,
      userRoleId: 0,
    };

    const userRoleId = await APIs.userRoles.add(userRoleToSend);
    console.log('UserRole assigned with ID:', userRoleId);

    // 4. Add supplier details with linked userId
    supplierToSend['userId'] = userId; // attach userId to supplier
    await APIs.supplier.add(supplierToSend);

    setSubmitted(true);

    // Redirect to supplier edit page
    setTimeout(() => {
      APIs.supplier.getAll().then(list => {
        const last = list[list.length - 1];
        if (last && last.supplierId) {
          navigate(`/supplier/edit/${last.supplierId}`);
        } else {
          navigate('/supplier');
        }
      });
    }, 1500);

  } catch (err) {
    console.error(err);
    setError('Failed to save supplier. Please try again.');
  } finally {
    setLoading(false);
  }
};


  const handleAddressSelect = (section: 'primaryAddress' | 'supplierAddress' | 'pickUpAddress' | 'deliverAddress', addr: IAddress) => {
    setSupplier(prev => ({
      ...prev,
      [section]: { ...addr },
      ...(section === 'primaryAddress' && { primaryAddressId: addr.addressId }),
      ...(section === 'supplierAddress' && { supplierAddressId: addr.addressId }),
      ...(section === 'pickUpAddress' && { pickUpAddressId: addr.addressId }),
      ...(section === 'deliverAddress' && { deliverAddressId: addr.addressId }),
    }));
    setShowAddressModal(null);
  };

  return (
    <Container className="supplier-form-container py-4">
      <Button
        size="sm"
        variant="outline-secondary"
        className="mb-4 d-flex align-items-center back-button"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft className="me-2" size={18} />
        Back to Suppliers
      </Button>

      <Card className="shadow-sm border-0 rounded-3 overflow-hidden">
        <Card.Header className="bg-white py-3">
          <div className="d-flex align-items-center">
            <div className="supplier-avatar bg-primary bg-opacity-10 rounded-circle me-3 d-flex align-items-center justify-content-center">
              {profilePicture ? (
                <img
                  src={URL.createObjectURL(profilePicture)}
                  alt="Preview"
                  className="img-fluid rounded-circle"
                  style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                />
              ) : (
                <PersonFill size={28} className="text-primary" />
              )}
            </div>
            <div>
              <h3 className="mb-0 fw-bold">Add New Supplier</h3>
              <small className="text-muted">Fill in the supplier details below</small>
            </div>
          </div>
        </Card.Header>

        <Card.Body className="p-4">
          {submitted && (
            <Alert
              variant="success"
              className="d-flex align-items-center border-0 shadow-sm"
              onClose={() => setSubmitted(false)}
              dismissible
            >
              <CheckCircleFill className="me-2" size={20} />
              <div>
                <Alert.Heading className="mb-1">Success!</Alert.Heading>
                <p className="mb-0 small">{supplier.supplierName} has been added successfully.</p>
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

              <Row className="">


                <Col md={6}>
                  <FloatingLabel controlId="supplierName" label="Supplier Name" className="mb-3">
                    <Form.Control
                      type="text"
                      name="supplierName"
                      value={supplier.supplierName}
                      onChange={handleChange}
                      required
                    />
                  </FloatingLabel>

                  <FloatingLabel controlId="contactName" label="Contact Person" className="mb-3">
                    <Form.Control
                      type="text"
                      name="contactName"
                      value={supplier.contactName}
                      onChange={handleChange}
                    />
                  </FloatingLabel>

                  <FloatingLabel controlId="email" label="Email" className="mb-3">
                    <Form.Control
                      type="email"
                      name="email"
                      value={supplier.email}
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
                      value={supplier.phone}
                      onChange={handleChange}
                      required
                    />
                  </FloatingLabel>

                  <FloatingLabel controlId="gstin" label="GSTIN" className="mb-3">
                    <Form.Control
                      type="text"
                      name="gstin"
                      value={supplier.gstin}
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

              <Accordion defaultActiveKey="0" alwaysOpen>
                {(['primaryAddress', 'supplierAddress', 'pickUpAddress', 'deliverAddress'] as const).map((section, index) => (
                  <Accordion.Item eventKey={String(index)} key={section}
                    className="mb-2 p-0 border-0 shadow-sm"

                  >
                    <Accordion.Header className='p-0'>
                      <div className="d-flex align-items-center w-100 justify-content-between p-0">
                        <div className="d-flex align-items-center">

                          {section === 'primaryAddress' ? (
                            <Building className="me-2 text-primary" />
                          ) : section === 'supplierAddress' ? (
                            <Building className="me-2 text-primary" />
                          ) : section === 'pickUpAddress' ? (
                            <BoxArrowInDown className="me-2 text-primary" />
                          ) : (
                            <Truck className="me-2 text-primary" />
                          )}
                          <h6 className="mb-0">
                            {
                              section === 'supplierAddress'
                                ? 'Supplier Address'
                                : section === 'pickUpAddress'
                                  ? 'Pickup Address'
                                  : section === 'primaryAddress'
                                    ? 'Primary Address'
                                    : 'Delivery Address'}
                          </h6>
                        </div>

                      </div>
                    </Accordion.Header>
                    <Accordion.Body>
                      <div className="d-flex justify-content-md-end mb-2">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation(); // Prevent accordion toggle when clicking button
                            setShowAddressModal(section);
                          }}
                        >
                          Select from existing
                        </Button>
                      </div>

                      <Row className="g-3">
                        {['addressLine1', 'addressLine2', 'city', 'state', 'pincode', 'country', 'landmark'].map((field) => (
                          <Col
                            md={field === 'addressLine1' || field === 'addressLine2' ? 12 : 6}
                            key={field}
                          >
                            <FloatingLabel
                              controlId={`${section}-${field}`}
                              label={field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                            >
                              <Form.Control
                                type="text"
                                name={field}
                                value={supplier[section]?.[field as keyof IAddress] || ''}
                                onChange={(e) => handleAddressChange(section, e)}
                                disabled
                              />
                            </FloatingLabel>
                          </Col>
                        ))}
                      </Row>
                    </Accordion.Body>
                  </Accordion.Item>
                ))}
              </Accordion>
            </div>


            {/* Form Actions */}
            <div className="form-actions border-top pt-4">
              <div className="d-flex justify-content-end gap-2">

                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  className=""
                  disabled={loading}
                >
                  {loading ? (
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
                    'Save Supplier'
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="outline-secondary"

                  onClick={() => navigate(-1)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </Form>
        </Card.Body>
      </Card>

      {/* Requirements Card */}
      <Card className="mt-4 supplier-requirements-card border-0">
        <Card.Header className="bg-white border-0 py-3">
          <h4 className="mb-0 d-flex align-items-center flex-wrap">
            <ShieldCheck className="me-2 text-primary" /> Supplier Requirements
          </h4>
        </Card.Header>
        <Card.Body className="supplier-requirements-body">
          <Row className="gy-3">
            <Col xs={12} md={6}>
              <div className="requirements-card-item p-3 rounded-3 h-100">
                <h6 className="requirements-title mb-3">Documentation</h6>
                <ul className="requirements-list">
                  <li className="requirements-list-item mb-2">
                    <span>Valid business license</span>
                  </li>
                  <li className="requirements-list-item mb-2">
                    <span>Company registration papers</span>
                  </li>
                  <li className="requirements-list-item">
                    <span>Tax compliance certificate</span>
                  </li>
                </ul>
              </div>
            </Col>
            <Col xs={12} md={6}>
              <div className="requirements-card-item p-3 rounded-3 h-100">
                <h6 className="requirements-title mb-3">Compliance</h6>
                <ul className="requirements-list">
                  <li className="requirements-list-item mb-2">
                    <span>Safety training certification</span>
                  </li>
                  <li className="requirements-list-item mb-2">
                    <span>Quality control documentation</span>
                  </li>
                  <li className="requirements-list-item">
                    <span>Annual compliance verification</span>
                  </li>
                </ul>
              </div>
            </Col>
          </Row>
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
              <thead className="table-light">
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
          <Button variant="secondary" onClick={() => setShowAddressModal(null)}>
            Close
          </Button>
          <Button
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
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default SupplierForm;