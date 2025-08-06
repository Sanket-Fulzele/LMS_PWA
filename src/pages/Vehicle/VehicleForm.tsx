import React, { useState, useEffect } from 'react';
import { Vehicle } from '../../interfaces/Vehicle';
import { Form, Button, Card, Container, FloatingLabel, Row, Col, Alert, Badge } from 'react-bootstrap';
import {
  Truck,
  Speedometer2,
  PersonFill,
  ArrowLeft,
  CheckCircleFill,
  GearFill,
  CalendarCheck,
  FuelPump,
  ClipboardCheck
} from 'react-bootstrap-icons';
import { useNavigate } from 'react-router-dom';
import './VehicleForm.css';
import { toast } from 'react-toastify';
import { APIs } from '../../services/HttpService';
import { DriverDetailsDTO } from '../../interfaces/Driver';

interface VehicleFormProps {
  initialData?: Vehicle;
  onSuccess?: (vehicle: Vehicle) => void;
  onCancel?: () => void;
}

const VehicleForm: React.FC<VehicleFormProps> = ({ initialData, onSuccess, onCancel }) => {
  const [vehicle, setVehicle] = useState<Vehicle>(
    initialData ?? {
      vehicleId: 0,
      vehicleNumber: '',
      vehicleType: '',
      capacity: 0,
      driverId: 0,
      isActive: undefined,
    }
  );

  const [showSuccess, setShowSuccess] = useState(false);
  const [validated, setValidated] = useState(false);
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState<DriverDetailsDTO[]>([]);

  useEffect(() => {
    if (initialData) setVehicle(initialData);
  }, [initialData]);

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

  // const handleChange: React.ChangeEventHandler<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement> = (e) => {
  //   const { name, value } = e.target;
  //   setVehicle((prev) => ({
  //     ...prev,
  //     [name]: name === 'capacity' || name === 'driverId' ? parseInt(value, 10) || 0 : value,
  //   }));
  //   setShowSuccess(false);
  // };

  const handleChange: React.ChangeEventHandler<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement> = (e) => {
    const { name, value } = e.target;

    let updatedValue: string | number = value;

    if (name === 'capacity') {
      if (value === '') {
        updatedValue = '';
      } else {
        const parsedValue = parseInt(value, 10);
        if (isNaN(parsedValue) || parsedValue > 99999) return;
        updatedValue = parsedValue;
      }
    }

    if (name === 'driverId') {
      updatedValue = parseInt(value, 10) || '';
    }

    setVehicle((prev) => ({
      ...prev,
      [name]: updatedValue,
    }));

    setShowSuccess(false);
  };



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // const form = e.currentTarget as HTMLFormElement;

    // if (form.checkValidity() === false) {
    //   e.stopPropagation();
    //   setValidated(true);
    //   return;
    // }

    try {
      let resultId = 0;
      resultId = await APIs.vehicles.add(vehicle);

      if (resultId > 0) {
        setShowSuccess(true);
        onSuccess?.(vehicle);
        setValidated(false);
        toast.success("Address saved successfully!");
        if (!initialData) {
          setVehicle({
            vehicleId: 0,
            vehicleNumber: '',
            vehicleType: '',
            capacity: 0,
            driverId: 0,
            isActive: undefined,
          });
        }
        navigate(`/vehicles`);
      } else {
        toast.error("Failed to save address.");
      }
    } catch (error) {
      console.error('Failed to save address:', error);
    } finally {
      setShowSuccess(false);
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
    'Car Carrier'
  ];

  const fuelTypes = [
    'Diesel',
    'Petrol',
    'Electric',
    'Hybrid',
    'CNG',
    'LPG'
  ];

  return (
    <Container className="vehicle-form-container py-4">
      <Button
        variant="link"
        className="text-muted mb-3 back-button"
        onClick={onCancel || (() => navigate(-1))}
      >
        <ArrowLeft className="me-2" size={18} />
        Back to Vehicles
      </Button>

      <Card className="ssshadow-lg border-1 vehicle-form-card">
        <Card.Header className="vehicle-form-header">
          <div className="header-content">
            <div className="vehicle-icon text-dark">
              <Truck size={24} />
            </div>
            <h4 className="mb-0 fw-bold text-dark">
              {vehicle.vehicleId ? 'Edit Vehicle' : 'Register New Vehicle'}
            </h4>
            {/* {vehicle.vehicleId && (
              <Badge bg="primary" className="status-badge">
                #{vehicle.vehicleId}
              </Badge>
            )} */}
          </div>
        </Card.Header>

        <Card.Body className="p-4">
          {showSuccess && (
            <Alert
              variant="success"
              onClose={() => setShowSuccess(false)}
              dismissible
              className="border-0 shadow-sm mb-4"
            >
              <div className="d-flex align-items-center">
                <CheckCircleFill className="me-2" size={20} />
                <div>
                  <Alert.Heading className="mb-1">
                    Success! Vehicle {vehicle.vehicleId ? 'updated' : 'registered'}
                  </Alert.Heading>
                  <p className="mb-0 small">
                    {vehicle.vehicleNumber} has been {vehicle.vehicleId ? 'updated' : 'added to your fleet'}.
                  </p>
                </div>
              </div>
            </Alert>
          )}

          <Form noValidate validated={validated} onSubmit={handleSubmit}>
            {/* Vehicle Information Section */}
            <div className="mb-4">
              <div className="d-flex align-items-center mb-3">
                <ClipboardCheck className="me-2 text-primary" size={20} />
                <h4 className="mb-0">Vehicle Information</h4>
              </div>
              <Row className="g-3">
                <Col md={6}>
                  <FloatingLabel controlId="vehicleNumber" label="Vehicle Number" className="mb-3">
                    <Form.Control
                      type="text"
                      name="vehicleNumber"
                      value={vehicle.vehicleNumber}
                      onChange={handleChange}
                      required
                      autoFocus
                      placeholder="Enter vehicle number"
                      className="form-control-lg"
                    />
                    <Form.Control.Feedback type="invalid">
                      Please provide a valid vehicle number
                    </Form.Control.Feedback>
                    <Form.Text className="text-muted small ps-2 mt-1">
                      Format: AB12CD3456
                    </Form.Text>
                  </FloatingLabel>
                </Col>
                <Col md={6}>
                  <FloatingLabel controlId="vehicleType" label="Vehicle Type" className="mb-3">
                    <Form.Select
                      name="vehicleType"
                      value={vehicle.vehicleType}
                      onChange={handleChange}
                      required
                      className="form-control-lg"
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

            {/* Specifications Section */}
            <div className="mb-4">
              <div className="d-flex align-items-center mb-3">
                <GearFill className="me-2 text-primary" size={20} />
                <h4 className="mb-0">Specifications</h4>
              </div>
              <Row className="g-3">
                <Col md={6}>
                  <FloatingLabel controlId="capacity" label="Capacity (kg)" className="mb-3">
                    <Form.Control
                      type="number"
                      name="capacity"
                      // value={vehicle.capacity}
                      value={vehicle.capacity === 0 ? '' : vehicle.capacity}
                      onChange={handleChange}
                      min="0"
                      max={999999}
                      step="100"
                      required
                      placeholder="Enter capacity"
                      className="form-control-lg"
                    />
                    <Form.Control.Feedback type="invalid">
                      Please enter a valid capacity
                    </Form.Control.Feedback>
                    <Form.Text className="text-muted small ps-2 mt-1 d-flex align-items-center">
                      <Speedometer2 className="me-2" size={14} />
                      Maximum load capacity in kilograms
                    </Form.Text>
                  </FloatingLabel>
                </Col>

              </Row>
            </div>

            {/* Additional Information Section */}
            <div className="mb-4">
              <div className="d-flex align-items-center mb-3">
                <CalendarCheck className="me-2 text-primary" size={20} />
                <h4 className="mb-0">Additional Information</h4>
              </div>
              <Row className="g-3">
                {/* <Col md={6}>
                  <FloatingLabel controlId="driverId" label="Assign Driver" className="mb-3">
                    <Form.Select
                      name="driverId"
                      value={vehicle.driverId || 0}
                      onChange={handleChange}
                      className="form-control-lg"
                    >
                      <option value={0}>-- Select a Driver --</option>
                      {drivers.map((driver) => (
                        <option key={driver.driverId} value={driver.driverId}>
                          {driver.driverName}
                        </option>
                      ))}
                    </Form.Select>
                    <Form.Text className="text-muted small ps-2 mt-1 d-flex align-items-center">
                      <PersonFill className="me-2" size={14} />
                      Optional: assign a driver to this vehicle
                    </Form.Text>
                  </FloatingLabel>
                </Col> */}

              </Row>
            </div>


            {/* Form Actions */}
            <div className="form-actions border-top pt-4">
              <div className="d-flex justify-content-end gap-2">

                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                // className="px-4 rrrrrounded-pill save-button"
                >
                  {vehicle.vehicleId ? 'Save Changes' : 'Register Vehicle'}
                </Button>
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={onCancel || (() => navigate(-1))}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default VehicleForm;