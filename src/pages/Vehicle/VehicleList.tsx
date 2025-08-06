// src/components/Vehicle/VehicleList.tsx
import React, { useState, useEffect } from 'react';
import { VehicleDetailDTO } from '../../interfaces/Vehicle';
import { Link } from 'react-router-dom';
import {
  Container,
  Card,
  Table,
  Button,
  Badge,
  Spinner,
  Dropdown,
  Form,
  Row,
  Col
} from 'react-bootstrap';
import {
  Truck,
  PlusCircle,
  PencilFill,
  TrashFill,
  ThreeDotsVertical,
  Search,
  FunnelFill,
  PrinterFill,
  ArrowLeft
} from 'react-bootstrap-icons';
import './VehicleList.css';
import { APIs } from '../../services/HttpService';

const VehicleList: React.FC = () => {
  const [vehicles, setVehicles] = useState<VehicleDetailDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const loadVehicles = async () => {
    try {
      setIsLoading(true);
      const data = await APIs.vehicles.getAll();

      //  Normalize IsActive to boolean
      const normalized = data.map((v: any) => ({
        ...v,
        IsActive: v.IsActive === 1 || v.IsActive === true || v.IsActive === "1",
      }));

      setVehicles(normalized);
    } catch (error) {
      console.error('Failed to load vehicles:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadVehicles();
  }, []);

  //  Filtering with normalized IsActive
  const filteredVehicles = vehicles.filter(vehicle => {
    const matchesSearch =
      vehicle.vehicleNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.vehicleType?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'active' && vehicle.isActive) ||
      (filterStatus === 'inactive' && !vehicle.isActive);

    return matchesSearch && matchesStatus;
  });

  return (
    <Container className="vehicle-list-container py-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-2">
            <Truck className="text-dark me-2" size={28} />
            Vehicle Management
          </h4>
          <p className="d-none d-md-block text-muted mb-0">
            Manage your vehicle fleet and assignments
          </p>
        </div>
        <Link to="/vehicles/new">
          <Button size="sm" variant="primary" title="Add Vehicle">
            <PlusCircle className="me-2 mb-1" />
            Add Vehicle
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="mb-4 shadow-sm border-0">
        <Card.Body className="p-0">
          <Row className="g-3 align-items-center">
            <Col md={6} lg={4}>
              <div className="input-group custom-input-group">
                <span className="input-group-text bg-white border-end-0">
                  <Search className="text-muted" />
                </span>
                <Form.Control
                  size="sm"
                  type="text"
                  placeholder="Search vehicles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="border-start-0"
                />
              </div>
            </Col>
            <Col md={6} lg={4}>
              <div className="input-group custom-input-group">
                <span className="input-group-text bg-white border-end-0">
                  <FunnelFill className="text-muted" />
                </span>
                <Form.Select
                  size="sm"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Form.Select>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Table */}
      <Card className="shadow-sm">
        <Card.Header className="bg-white py-3 px-4">
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0 fw-semibold">Vehicle List</h5>
            <div className="d-flex align-items-center">
              <span className="text-muted me-3 small">
                Showing {filteredVehicles.length}{' '}
                {filteredVehicles.length === 1 ? 'vehicle' : 'vehicles'}
              </span>
              <Button variant="link" className="text-muted p-0">
                <PrinterFill size={18} />
              </Button>
            </div>
          </div>
        </Card.Header>

        <Card.Body className="p-0">
          {isLoading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-2 text-muted">Loading vehicles...</p>
            </div>
          ) : filteredVehicles.length === 0 ? (
            <div className="text-center py-5">
              <Truck size={48} className="text-muted mb-3 opacity-50" />
              <h5 className="text-muted mb-2">No vehicles found</h5>
              <p className="text-muted mb-4">
                Add your first vehicle to get started
              </p>
              <Link to="/vehicles/new">
                <Button variant="primary" className="rounded-pill px-4">
                  <PlusCircle className="me-2" />
                  Add Vehicle
                </Button>
              </Link>
            </div>
          ) : (
            <div className="table-responsive" style={{ maxHeight: "500px", overflowY: "auto" }}>
              <Table hover className="mb-0">
                <thead className='sticky-top bg-white'>
                  <tr>
                    <th>Vehicle</th>
                    <th>Type</th>
                    <th>Capacity</th>
                    <th>Status</th>
                    <th className="pe-4 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVehicles.map((vehicle) => (
                    <tr key={vehicle.vehicleId}>
                      <td>{vehicle.vehicleNumber}</td>
                      <td>
                        <Badge bg={getVehicleTypeColor(vehicle.vehicleType)}>
                          {vehicle.vehicleType}
                        </Badge>
                      </td>
                      <td>{vehicle.capacity} kg</td>
                      <td>
                        <Badge bg={getStatusColor(vehicle.isActive ? 'active' : 'inactive')}>
                          {vehicle.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>

                      <td className="pe-4 text-end">
                        <div className="d-flex justify-content-end gap-2">
                          <Link to={`/vehicles/edit/${vehicle.vehicleId}`}>
                            <Button variant="outline-primary" size="sm" title="Edit">
                              <PencilFill size={16} />
                            </Button>
                          </Link>
                          <Link to={`/vehicles/delete/${vehicle.vehicleId}`}>
                            <Button variant="outline-danger" size="sm" title="Delete">
                              <TrashFill size={16} />
                            </Button>
                          </Link>
                          {/* <Dropdown>
                            <Dropdown.Toggle
                              variant="outline-light"
                              size="sm"
                              className="border-0"
                            >
                              <ThreeDotsVertical size={16} />
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                              <Dropdown.Item as={Link} to={`/vehicles/edit/${vehicle.vehicleId}`}>
                                <PencilFill className="me-2" />
                                Edit
                              </Dropdown.Item>
                              <Dropdown.Item as={Link} to={`/vehicles/${vehicle.vehicleId}`}>
                                <ArrowLeft className="me-2" />
                                View Details
                              </Dropdown.Item>
                              <Dropdown.Divider />
                              <Dropdown.Item as={Link} to={`/vehicles/delete/${vehicle.vehicleId}`} className="text-danger">
                                <TrashFill className="me-2" />
                                Delete
                              </Dropdown.Item>
                            </Dropdown.Menu>
                          </Dropdown> */}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

// Badge color helpers
function getVehicleTypeColor(type: string | undefined): string {
  switch (type?.toLowerCase()) {
    case 'truck': return 'dark';
    case 'van': return 'warning';
    case 'pickup': return 'success';
    case 'refrigerated truck': return 'info';
    default: return 'secondary';
  }
}

function getStatusColor(status: string | undefined): string {
  switch (status?.toLowerCase()) {
    case 'active': return 'success';
    case 'inactive': return 'secondary';
    default: return 'primary';
  }
}

export default VehicleList;
