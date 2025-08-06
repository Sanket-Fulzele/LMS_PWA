import React, { useEffect, useState } from 'react';
import {
  Card, Button, Table, Modal, Form, Alert, Container,
  InputGroup, Accordion, Row, Col, Spinner
} from 'react-bootstrap';
import {
  GeoAltFill, CreditCardFill,
  PencilFill, TrashFill, PlusCircleFill,
  CheckCircleFill, XCircleFill, Search
} from 'react-bootstrap-icons';
import { EAddressType, IAddress } from '../../interfaces/Address';
import { APIs } from '../../services/HttpService';
import { toast } from 'react-toastify';
import { SupplierDetailsDTO } from '../../interfaces/Supplier';
import './Address.css';

const AddressComponent: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [currentAddress, setCurrentAddress] = useState<IAddress | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [addresses, setAddresses] = useState<IAddress[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierDetailsDTO[]>([]);
  const [selectedSupplierId, setSelectedSupplierId] = useState<number | "">( "");
  const [supplierAddresses, setSupplierAddresses] = useState<number[]>([]);

  // Fetch suppliers for dropdown
  useEffect(() => {
    APIs.supplier.getAll().then(setSuppliers).catch(() => setSuppliers([]));
  }, []);

  const loadAddresses = async () => {
    try {
      const data = await APIs.address.getAll();
      setAddresses(data);
    } catch (error) {
      console.error('Failed to load addresses:', error);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  // When supplier is selected, fetch supplier details and extract address IDs
  useEffect(() => {
    const fetchSupplierAddresses = async () => {
      if (!selectedSupplierId) {
        setSupplierAddresses([]);
        return;
      }
      try {
        const supplier = await APIs.supplier.getById(Number(selectedSupplierId));
        // Collect all address IDs from supplier (if present)
        const ids: number[] = [];
        if (supplier.primaryAddressId) ids.push(supplier.primaryAddressId);
        if (supplier.supplierAddressId) ids.push(supplier.supplierAddressId);
        if (supplier.pickUpAddressId) ids.push(supplier.pickUpAddressId);
        if (supplier.deliverAddressId) ids.push(supplier.deliverAddressId);
        setSupplierAddresses(ids);
      } catch {
        setSupplierAddresses([]);
      }
    };
    fetchSupplierAddresses();
  }, [selectedSupplierId]);

  // Filter addresses by supplier if selected, otherwise show all
  const filteredAddresses = addresses.filter(address => {
    if (!selectedSupplierId) {
      return (
        address.addressLine1.toLowerCase().includes(searchTerm.toLowerCase()) ||
        address.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        address.pincode.includes(searchTerm)
      );
    }
    // If supplier selected, show only addresses matching supplier's address IDs
    return (
      supplierAddresses.includes(address.addressId) &&
      (
        address.addressLine1.toLowerCase().includes(searchTerm.toLowerCase()) ||
        address.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        address.pincode.includes(searchTerm)
      )
    );
  });

  const handleEdit = (address: IAddress) => {
    setCurrentAddress(address);
    setIsEditing(true);
    setShowModal(true);
  };

  const handleAddNew = (typeId: EAddressType) => {
    setCurrentAddress({
      addressId: 0,
      addressTypeId: typeId,
      addressLine1: "",
      addressLine2: null,
      city: "",
      state: "",
      pincode: "",
      country: "",
      latitude: null,
      longitude: null,
      landmark: null,
      createdAt: new Date().toISOString(),
      updatedAt: null
    });
    setIsEditing(false);
    setShowModal(true);
  };

  const handleDelete = async (id: number | undefined) => {
    if (id && id > 0) {
      try {
        await APIs.address.delete(id);
        setAddresses(prev => prev.filter(a => a.addressId !== id));
        setShowDeleteAlert(true);
        setTimeout(() => setShowDeleteAlert(false), 3000);
      } catch (err) {
        toast.error("Failed to delete address.");
      }
    }
  };

  const handleSave = async () => {
    if (!currentAddress) return;
    setIsLoading(true);

    try {
      let resultId = 0;
      if (isEditing) {
        resultId = await APIs.address.update(currentAddress);
      } else {
        resultId = await APIs.address.add(currentAddress);
      }

      if (resultId > 0) {
        toast.success("Address saved successfully!");
        await loadAddresses();
        setShowModal(false);
        setCurrentAddress(null);
      } else {
        toast.error("Failed to save address.");
      }
    } catch (error) {
      console.error('Failed to save address:', error);
      toast.error("An error occurred while saving.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!currentAddress) return;
    const { name, value } = e.target;
    setCurrentAddress({
      ...currentAddress,
      [name]: value
    });
  };

  const renderTable = (typeId: EAddressType, title: string) => (
    <Accordion.Item eventKey={title} className="mb-60 border-1 shadow-sm">
      <Accordion.Header className="bg-info">
        <div className="d-flex align-items-center">
          <CreditCardFill className="me-2 text-success" />
          <h5 className="mb-0">{title} Addresses</h5>
        </div>
      </Accordion.Header>
      <Accordion.Body className="p-0">
        <div className="table-responsive">
          <Table hover className="mb-0">
            <thead className="bg-light">
              <tr>
                <th>#</th>
                <th>Address</th>
                <th>City/State</th>
                <th>Pincode</th>
                <th>Country</th>
                <th className="text-end">
                  <Button
                    variant="success"
                    size="sm"
                    className="rounded-pill"
                    onClick={() => handleAddNew(typeId)}
                  >
                    <PlusCircleFill className="me-1" />
                    Add {title}
                  </Button>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredAddresses.filter(a => a.addressTypeId === typeId).map((address, index) => (
                <tr key={address.addressId}>
                  <td>{index + 1}</td>
                  <td>
                    <div className="fw-semibold">{address.addressLine1}</div>
                    <div className="text-muted small">{address.addressLine2}</div>
                    {address.landmark && <div className="text-muted small">Landmark: {address.landmark}</div>}
                  </td>
                  <td>{address.city}, {address.state}</td>
                  <td>{address.pincode}</td>
                  <td>{address.country}</td>
                  <td className="text-end">
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="me-2 rounded-circle p-2"
                      onClick={() => handleEdit(address)}
                    >
                      <PencilFill size={14} />
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      className="rounded-circle p-2"
                      onClick={() => handleDelete(address.addressId)}
                    >
                      <TrashFill size={14} />
                    </Button>
                  </td>
                </tr>
              ))}
              {filteredAddresses.filter(a => a.addressTypeId === typeId).length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-4 text-muted">
                    No {title.toLowerCase()} addresses found
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </Accordion.Body>
    </Accordion.Item>
  );

  return (
    <Container className="py-4">
      {showDeleteAlert && (
        <Alert
          variant="success"
          className="position-fixed top-0 end-0 m-3"
          style={{ zIndex: 9999 }}
          dismissible
          onClose={() => setShowDeleteAlert(false)}
        >
          Address deleted successfully!
        </Alert>
      )}
      <Card className="shadow-lg border-1 rounded-4 overflow-hidden">
        <Card.Header className="bg-gradient-primary text-white py-3">
          <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center text-dark">
              <GeoAltFill className="me-2 text-dark" size={24} />
              <h4 className="mb-0 text-dark fw-bold">Address Management</h4>
            </div>
            {/* --- Supplier Dropdown Inserted Here --- */}
            <div className="d-flex align-items-center gap-3">
              <Form.Select
                value={selectedSupplierId}
                onChange={e => setSelectedSupplierId(e.target.value ? Number(e.target.value) : "")}
                className="rounded-pill"
                style={{ minWidth: 200 }}
              >
                <option value="">Select Suppliers</option>
                {suppliers.map(s => (
                  <option key={s.supplierId} value={s.supplierId}>
                    {s.supplierName}
                  </option>
                ))}
              </Form.Select>
              <InputGroup style={{ width: '300px' }}>
                <Form.Control
                  type="search"
                  placeholder="Search addresses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="rounded-pill"
                />
                <Button variant="light" className="rounded-pill">
                  <Search />
                </Button>
              </InputGroup>
            </div>
          </div>
        </Card.Header>

        <Card.Body>
          <Accordion defaultActiveKey={['Primary','Billing', 'Picking', 'Delivery']} alwaysOpen>
            {renderTable(EAddressType.Primary, "Primary")}
            {renderTable(EAddressType.Billing, "Billing")}
            {renderTable(EAddressType.Picking, "Picking")}
            {renderTable(EAddressType.Delivery, "Delivery")}
          </Accordion>
        </Card.Body>
      </Card>

      {/* Modal with all IAddress fields */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{isEditing ? "Edit Address" : "Add Address"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Address Line 1</Form.Label>
                  <Form.Control
                    type="text"
                    name="addressLine1"
                    value={currentAddress?.addressLine1 || ""}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Address Line 2</Form.Label>
                  <Form.Control
                    type="text"
                    name="addressLine2"
                    value={currentAddress?.addressLine2 || ""}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>City</Form.Label>
                  <Form.Control
                    type="text"
                    name="city"
                    value={currentAddress?.city || ""}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>State</Form.Label>
                  <Form.Control
                    type="text"
                    name="state"
                    value={currentAddress?.state || ""}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Pincode</Form.Label>
                  <Form.Control
                    type="text"
                    name="pincode"
                    value={currentAddress?.pincode || ""}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Country</Form.Label>
                  <Form.Control
                    type="text"
                    name="country"
                    value={currentAddress?.country || ""}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Latitude</Form.Label>
                  <Form.Control
                    type="number"
                    step="any"
                    name="latitude"
                    value={currentAddress?.latitude ?? ""}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Longitude</Form.Label>
                  <Form.Control
                    type="number"
                    step="any"
                    name="longitude"
                    value={currentAddress?.longitude ?? ""}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label>Landmark</Form.Label>
                  <Form.Control
                    type="text"
                    name="landmark"
                    value={currentAddress?.landmark || ""}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setShowModal(false)}>
            <XCircleFill className="me-2" /> Cancel
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={isLoading}>
            {isLoading ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Saving...
              </>
            ) : (
              <>
                <CheckCircleFill className="me-2" /> Save Address
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AddressComponent;
