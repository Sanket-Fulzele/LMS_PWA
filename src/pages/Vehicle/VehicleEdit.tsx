import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Form, Button, Card, Alert, Spinner, FloatingLabel, Row, Col } from 'react-bootstrap';
import { mapVehicleDetailDTOToVehicle, Vehicle } from '../../interfaces/Vehicle';
import { DriverDetailsDTO } from '../../interfaces/Driver'; // <-- make sure this file exists
import { Truck, Speedometer2, PersonFill, ArrowLeft, CheckCircleFill } from 'react-bootstrap-icons';
import './VehicleEdit.css';
import { toast } from 'react-toastify';
import { APIs } from '../../services/HttpService';

const EditVehicle: React.FC = () => {
  const { vehicleId } = useParams<{ vehicleId: string }>();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [drivers, setDrivers] = useState<DriverDetailsDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [validated, setValidated] = useState(false);

  // Load vehicle details
  const loadVehicle = async (vehicleId: string | undefined) => {
    try {
      if (vehicleId) {
        const id = parseInt(vehicleId, 10);
        const data = await APIs.vehicles.getById(id);
        const formattedData = mapVehicleDetailDTOToVehicle(data);
        setVehicle(formattedData);
      }
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to load vehicle:', error);
    }
  };

  // Fetch drivers
  useEffect(() => {
    const fetchDrivers = async () => {
      try {
        const data = await APIs.drivers.getAll();
        setDrivers(data);
      } catch (error) {
        console.error('Failed to fetch drivers:', error);
      }
    };

    fetchDrivers();
  }, []);

  useEffect(() => {
    loadVehicle(vehicleId);
  }, [vehicleId]);

  // Handle change
  const handleChange: React.ChangeEventHandler<any> = (e) => {
    const { name, value } = e.target;
    if (!vehicle) return;
    setVehicle({
      ...vehicle,
      [name]: ['capacity', 'driverId'].includes(name) ? parseInt(value, 10) || 0 : value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;

    if (form.checkValidity() === false || !vehicle) {
      e.stopPropagation();
      setValidated(true);
      return;
    }

    try {
      const resultId = await APIs.vehicles.update(vehicle);
      if (resultId > 0) {
        setShowSuccess(true);
        toast.success('Vehicle updated successfully!');
        setTimeout(() => navigate('/vehicles'), 1500);
      } else {
        toast.error('Failed to save vehicle.');
      }
    } catch (error) {
      console.error('Failed to save vehicle:', error);
      toast.error('Error updating vehicle.');
    }
  };

  const vehicleTypes = [
    'Truck',
    'Van',
    'Pickup',
    'Trailer',
    'Refrigerated Truck',
    'Flatbed Truck',
    'Tanker Truck',
    'Box Truck',
  ];

  if (isLoading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
        <Spinner animation="border" variant="primary" role="status">
          <span className="visually-hidden">Loading vehicle...</span>
        </Spinner>
      </Container>
    );
  }

  if (!vehicle) {
    return (
      <Container className="py-4">
        <Alert variant="danger" className="text-center">
          Vehicle not found
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <Row className="justify-content-center">
        <Col xl={8} lg={10}>
          <Card className="border-1 shadow-lg rounded-3 overflow-hidden">
            <Card.Header className="bg-light text-dark py-2">
              <div className="d-flex align-items-center">
                <Button
                  variant="link"
                  className="text-dark me-3 p-0"
                  onClick={() => navigate('/vehicles')}
                  aria-label="Go back"
                >
                  <ArrowLeft size={24} />
                </Button>
                <div className="d-flex align-items-center">
                  <Truck size={28} className="me-3" />
                  <h4 className="h4 mb-0 fw-bold">Edit Vehicle Details</h4>
                </div>
              </div>
            </Card.Header>

            <Card.Body className="p-4">
              {showSuccess && (
                <Alert
                  variant="success"
                  className="border-0 bg-success-light text-success-dark d-flex align-items-center"
                  dismissible
                  onClose={() => setShowSuccess(false)}
                >
                  <CheckCircleFill className="me-2" size={20} />
                  <span className="fw-medium">Vehicle details updated successfully!</span>
                </Alert>
              )}

              <Form noValidate validated={validated} onSubmit={handleSubmit}>
                {/* Vehicle Information */}
                <div className="mb-4">
                  <h3 className="h5 text-secondary mb-3">Vehicle Information</h3>
                  <Row className="g-3">
                    <Col md={6}>
                      <FloatingLabel controlId="vehicleNumber" label="Vehicle Number" className="mb-3">
                        <Form.Control
                          type="text"
                          name="vehicleNumber"
                          value={vehicle.vehicleNumber}
                          onChange={handleChange}
                          required
                          placeholder="Enter vehicle number"
                        />
                        <Form.Control.Feedback type="invalid">
                          Please provide a valid vehicle number
                        </Form.Control.Feedback>
                      </FloatingLabel>
                    </Col>
                    <Col md={6}>
                      <FloatingLabel controlId="vehicleType" label="Vehicle Type" className="mb-3">
                        <Form.Select
                          name="vehicleType"
                          value={vehicle.vehicleType}
                          onChange={handleChange}
                          required
                        >
                          <option value="">Select vehicle type</option>
                          {vehicleTypes.map((type, idx) => (
                            <option key={`type-${idx}`} value={type}>
                              {type}
                            </option>
                          ))}
                        </Form.Select>
                        <Form.Control.Feedback type="invalid">
                          Please select a vehicle type
                        </Form.Control.Feedback>
                      </FloatingLabel>
                    </Col>
                  </Row>
                </div>

                {/* Specifications */}
                <div className="mb-2">
                  <h3 className="h5 text-secondary mb-3">Specifications</h3>
                  <Row className="g-3">
                    <Col md={6}>
                      <FloatingLabel controlId="capacity" label="Capacity (kg)" className="mb-3">
                        <Form.Control
                          type="number"
                          name="capacity"
                          value={vehicle.capacity}
                          onChange={handleChange}
                          min="0"
                          step="100"
                          required
                          placeholder="Enter capacity"
                        />
                        <div className="d-flex align-items-center mt-2 text-muted">
                          <Speedometer2 className="me-2 text-primary" size={16} />
                          <small>Maximum load capacity in kilograms</small>
                        </div>
                        <Form.Control.Feedback type="invalid">
                          Please enter a valid capacity
                        </Form.Control.Feedback>
                      </FloatingLabel>
                    </Col>

                    {/* Driver Dropdown */}
                    {/* <Col md={6}>
                      <FloatingLabel controlId="driverId" label="Assign Driver" className="mb-3">
                        <Form.Select
                          name="driverId"
                          value={vehicle.driverId || 0}
                          onChange={handleChange}
                        >
                          <option value={0}>-- Select a Driver --</option>
                          {drivers.map((driver) => (
                            <option key={driver.driverId} value={driver.driverId}>
                              {driver.driverName}
                            </option>
                          ))}
                        </Form.Select>
                        <div className="d-flex align-items-center mt-2 text-muted">
                          <PersonFill className="me-2 text-primary" size={16} />
                          <small>Optional: assign a driver to this vehicle</small>
                        </div>
                      </FloatingLabel>
                    </Col> */}

                    <Col md={6}>
                      <Form.Check
                        type="switch"
                        id="isActive"
                        name="isActive"
                        label="Is Active?"
                        checked={vehicle.isActive}
                        onChange={(e) =>
                          setVehicle({
                            ...vehicle,
                            isActive: e.target.checked,
                          })
                        }
                      />
                      <div className="text-muted mt-1">
                        <small>Enable if this vehicle is currently available for operations</small>
                      </div>
                    </Col>
                  </Row>
                </div>

                <div className="d-flex justify-content-end gap-3 pt-2">
                  <Button variant="primary" size="sm" type="submit">
                    Save Changes
                  </Button>
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    onClick={() => navigate('/vehicles')}
                  >
                    Cancel
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default EditVehicle;
