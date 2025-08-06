// SupplierList.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Table, Button, Container, Badge, Card, Row, Col, Dropdown, Spinner } from 'react-bootstrap';
import {
  PersonFill,
  PlusCircleFill,
  TelephoneFill,
  Truck,
  PencilFill,
  EyeFill,
  FileEarmarkArrowDown,
  PrinterFill,
  FunnelFill,
  Search
} from 'react-bootstrap-icons';
import { APIs } from '../../../services/HttpService';
import { SupplierDetailsDTO } from '../../../interfaces/Supplier';
import './SupplierList.css';

const SupplierList: React.FC = () => {
  const [suppliers, setSuppliers] = useState<SupplierDetailsDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        const data = await APIs.supplier.getAll();
        setSuppliers(data);
      } catch (err) {
        setError('Failed to fetch suppliers');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSuppliers();
  }, []);

  // filtering by search and status
  const filteredSuppliers = suppliers.filter((supplier) => {
    const matchesSearch = supplier.supplierName?.toLowerCase().includes(search.toLowerCase()) ||
      supplier.phone?.includes(search);
    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Active' && supplier.isActive) ||
      (statusFilter === 'Inactive' && !supplier.isActive);

    return matchesSearch && matchesStatus;
  });

  return (
    <Container className="driver-list-container py-4">
      <Row className="justify-content-center">
        <Col>
          {/* Header Section */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h5 className="mb-2">
                <PersonFill className="text-dark me-2" size={32} />
                Supplier Management
              </h5>
              <p className="text-muted mb-0 d-none d-md-block">Manage your fleet supplier and their information</p>
            </div>
            <Link to="/supplier/new">
              <Button variant="primary" size="sm" className="">
                <PlusCircleFill className=" mb-1" title="Add New Supplier" />
                <span className="d-none d-md-inline ms-2" title="Add New Supplier">Add New Supplier</span>
              </Button>
            </Link>
          </div>

          {/* Filters and Search */}
          <Card className="mb-4 border-0 custom-card">
            <Card.Body className="p-0">
              <Row className="g-3 align-items-center">
                <Col md={6} lg={4}>
                  <div className="input-group custom-input-group">
                    <span className="input-group-text bg-white border-end-0">
                      <Search className="text-muted" />
                    </span>
                    <input
                      type="text"
                      className="form-control border-start-0 py-1"
                      placeholder="Search Supplier..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </Col>
                <Col md={6} lg={4}>
                  <div className="input-group custom-input-group">
                    <span className="input-group-text bg-white border-end-0">
                      <FunnelFill className="text-muted" />
                    </span>
                    <select
                      className="form-select border-start-0 py-1"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option>All</option>
                      <option>Active</option>
                      <option>Inactive</option>
                    </select>
                  </div>
                </Col>
                {/* <Col lg={4} className="d-none d-lg-block text-end">
                  <Dropdown drop="down" autoClose="outside">
                    <Dropdown.Toggle
                      variant="outline-secondary"
                      className="rounded-pill px-3"
                    >
                      <FileEarmarkArrowDown className="me-2" />
                      Export
                    </Dropdown.Toggle>
                    <Dropdown.Menu align="end" popperConfig={{ strategy: "fixed" }}>
                      <Dropdown.Item>Export as CSV</Dropdown.Item>
                      <Dropdown.Item>Export as Excel</Dropdown.Item>
                      <Dropdown.Item>Export as PDF</Dropdown.Item>
                    </Dropdown.Menu>
                  </Dropdown>
                </Col> */}
              </Row>
            </Card.Body>
          </Card>


          {/* Supplier Table */}
          <Card className="border-1 shadow-sm driver-table-card">
            <Card.Header className="bg-white border-bottom-0 py-3 px-4">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0 fw-semibold">Supplier List</h5>
                <div className="d-flex align-items-center">
                  <span className="text-muted me-3 small">
                    Showing {filteredSuppliers.length} {filteredSuppliers.length === 1 ? 'supplier' : 'suppliers'}
                  </span>
                  <Button variant="link" className="text-muted p-0">
                    <PrinterFill size={18} />
                  </Button>
                </div>
              </div>
            </Card.Header>

            <Card.Body className="p-0">
              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" />
                </div>
              ) : error ? (
                <div className="text-center py-5 text-danger">{error}</div>
              ) : filteredSuppliers.length > 0 ? (
                <div className="table-responsive" style={{ maxHeight: "500px", overflowY: "auto" }}>
                  <Table hover className="mb-0 driver-table">
                    <thead className='sticky-top bg-white'>
                      <tr className="py-1">
                        <th className="ps-4">Supplier</th>
                        <th>Contact</th>
                        <th>GST Number</th>
                        <th>Vehicle</th>
                        <th>Status</th>
                        <th className="pe-4 text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredSuppliers.map((supplier) => (
                        <tr key={supplier.supplierId} className="driver-row py-1">
                          <td className="ps-4">
                            <div className="d-flex align-items-center">
                              <div className="driver-avatar me-3">
                                <PersonFill size={18} />
                              </div>
                              <span className="fw-semibold">{supplier.supplierName}</span>
                            </div>
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <TelephoneFill className="me-2 text-muted" size={14} />
                              {supplier.phone}
                            </div>
                          </td>
                          <td>
                            <Badge bg="info" className="text-uppercase px-2 py-1 license-badge">
                              {supplier.gstin ?? 'N/A'}
                            </Badge>
                          </td>
                          <td>
                            <Badge bg="secondary" className="text-uppercase px-2 py-1 vehicle-badge">
                              <Truck className="me-1" size={12} />
                              {/* If vehicle info comes later, replace this */}
                              {supplier.deliverAddress?.city ?? 'N/A'}
                            </Badge>
                          </td>
                          <td>
                            <Badge
                              bg={supplier.isActive ? 'success' : 'secondary'}
                              className="status-badge"
                            >
                              {supplier.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </td>
                          <td className="pe-4">
                            <div className="d-flex justify-content-end align-items-center gap-2">
                              <Link to={`/supplier/view/${supplier.supplierId}`}>
                                <Button
                                  variant="outline-primary"
                                  size="sm"
                                  className=""
                                  title="View"
                                >
                                  <EyeFill size={16} className='mb-1'/>
                                </Button>
                              </Link>
                              <Link to={`/supplier/edit/${supplier.supplierId}`}>
                                <Button
                                  variant="outline-secondary"
                                  size="sm"
                                  className=""
                                  title="Edit"
                                >
                                  <PencilFill size={16} />
                                </Button>
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-5 empty-state">
                  <PersonFill size={48} className="text-muted mb-3 opacity-50" />
                  <h5 className="text-muted mb-2">No Supplier found</h5>
                  <p className="text-muted mb-4">Add your first supplier to get started with fleet management</p>
                  <Link to="/supplier/new">
                    <Button variant="primary" className="rounded-pill px-4">
                      <PlusCircleFill className="me-2" />
                      Add Supplier
                    </Button>
                  </Link>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default SupplierList;
