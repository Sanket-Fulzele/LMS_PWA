// DriverList.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Table,
  Button,
  Container,
  Badge,
  Card,
  Row,
  Col,
  Dropdown,
  Spinner
} from 'react-bootstrap';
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
  Search,
  EnvelopeFill
} from 'react-bootstrap-icons';
import { APIs } from '../../../services/HttpService';
import { DriverDetailsDTO } from '../../../interfaces/Driver';
// import './DriverList.css';

const DriverList: React.FC = () => {
  const [drivers, setDrivers] = useState<DriverDetailsDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Fetch driver list
  useEffect(() => {
    const fetchDrivers = async () => {
      try {
        const data = await APIs.drivers.getAll();
        setDrivers(data);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch drivers');
      } finally {
        setLoading(false);
      }
    };

    fetchDrivers();
  }, []);

  // Apply search & status filters
  const filteredDrivers = drivers.filter((driver) => {
    const matchesSearch =
      driver.driverName?.toLowerCase().includes(search.toLowerCase()) ||
      driver.phone?.includes(search);
    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Active' && driver.isActive) ||
      (statusFilter === 'Inactive' && !driver.isActive);

    return matchesSearch && matchesStatus;
  });

  return (
    <Container className="driver-list-container py-4">
      <Row className="justify-content-center">
        <Col>
          {/* Header Section */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h4 className="fw-bold mb-2">
                <PersonFill className="text-dark me-2" size={32} />
                Driver Management
              </h4>
              <p className="d-none d-md-block text-muted mb-0">Manage your fleet drivers and their information</p>
            </div>
            <Link to="/drivers/new">
              <Button size="sm" variant="primary" className="">
                <PlusCircleFill className="me-2 mb-1" />
                Add New Driver
              </Button>
            </Link>
          </div>

          {/* Filters and Search */}
          <Card className="mb-4 shadow-sm border-0">
            <Card.Body className="p-0">
              <Row className="g-3 align-items-center">
                <Col md={6} lg={4}>
                  <div className="input-group custom-input-group">
                    <span className="input-group-text bg-white border-end-0">
                      <Search className="text-muted" />
                    </span>
                    <input
                      type="text"
                      className="form-control border-start-0"
                      placeholder="Search drivers..."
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
                      className="form-select"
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

          {/* Main Driver Table */}
          <Card className="border-1 shadow-sm driver-table-card">
            <Card.Header className="bg-white border-bottom-0 py-3 px-4">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0 fw-semibold">Driver List</h5>
                <div className="d-flex align-items-center">
                  <span className="text-muted me-3 small">
                    Showing {filteredDrivers.length}{' '}
                    {filteredDrivers.length === 1 ? 'driver' : 'drivers'}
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
              ) : filteredDrivers.length > 0 ? (
                <div className="table-responsive" style={{ maxHeight: "500px", overflowY: "auto" }}>
                  <Table hover className="mb-0 driver-table">
                    <thead className='sticky-top bg-white'>
                      <tr>
                        <th>Driver</th>
                        <th>Contact</th>
                        <th>Email</th>
                        <th>License</th>
                        <th>Vehicle</th>
                        <th>Status</th>
                        <th className="pe-4 text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDrivers.map((driver) => (
                        <tr key={driver.driverId} className="driver-row">
                          <td>
                            <div className="d-flex align-items-center">
                              <div className="driver-avatar me-3">
                                <PersonFill size={18} />
                              </div>
                              <span className="fw-semibold">{driver.driverName}</span>
                            </div>
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <TelephoneFill className="me-2 text-muted" size={14} />
                              {driver.phone}
                            </div>
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <EnvelopeFill className="me-2 text-muted" size={14} />
                              {driver.email}
                            </div>
                          </td>
                          <td>
                            <Badge bg="info" className="text-uppercase px-2 py-1 license-badge">
                              {driver.licenseNumber ?? 'N/A'}
                            </Badge>
                          </td>
                          <td>
                            <Badge bg="secondary" className="text-uppercase px-2 py-1 vehicle-badge">
                              <Truck className="me-1" size={12} />
                              {driver.vehicleNumber ?? 'N/A'}
                            </Badge>
                          </td>
                          <td>
                            <Badge
                              bg={driver.isActive ? 'success' : 'secondary'}
                              className="status-badge"
                            >
                              {driver.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </td>
                          <td className="pe-4">
                            <div className="d-flex justify-content-end gap-2">
                              <Link to={`/drivers/view/${driver.driverId}`}>
                                <Button
                                  variant="outline-primary"
                                  size="sm"
                                  title="View"
                                >
                                  <EyeFill size={16} className='mb-1'/>
                                </Button>
                              </Link>
                              <Link to={`/drivers/edit/${driver.driverId}`}>
                                <Button
                                  variant="outline-secondary"
                                  size="sm"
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
                  <h5 className="text-muted mb-2">No drivers found</h5>
                  <p className="text-muted mb-4">
                    Add your first driver to get started with fleet management
                  </p>
                  <Link to="/drivers/new">
                    <Button variant="primary" className="rounded-pill px-4">
                      <PlusCircleFill className="me-2" />
                      Add Driver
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

export default DriverList;
