import React, { useEffect, useState } from 'react';
import { Form, Button, Card, Container, FloatingLabel, Row, Col, Alert, Spinner, Modal, Table } from 'react-bootstrap';
import { BoxSeam, ArrowLeft, CheckCircleFill, ClipboardCheck, Rulers, Tag, PlusLg } from 'react-bootstrap-icons';
import { useNavigate, useParams } from 'react-router-dom';
import './InventoryItemEdit.css';
import { IInventoryItem } from '../../interfaces/InventoryItem';
import { toast } from 'react-toastify';
import { APIs } from '../../services/HttpService';
import { BsUpcScan } from 'react-icons/bs';
// import { idText } from 'typescript';


interface BarcodeObj {
  barcodeId: number;
  inventoryItemId: number;
  barcode: string;
  isPrimary: boolean;
}

interface BarcodeModalProps {
  show: boolean;
  onHide: () => void;
  onSave: (barcodes: string[]) => void;
  barcodes: string[];
  setBarcodes: React.Dispatch<React.SetStateAction<string[]>>;
}

const AddBarcodeModal: React.FC<BarcodeModalProps> = ({
  show,
  onHide,
  onSave,
  barcodes,
  setBarcodes
}) => {
  const [barcodeInput, setBarcodeInput] = useState<string>('');

  const handleAddBarcode = (): void => {
    if (barcodeInput.trim()) {
      setBarcodes([...barcodes, barcodeInput.trim()]);
      setBarcodeInput('');
    }
  };

  const handleRemoveBarcode = (index: number): void => {
    setBarcodes(barcodes.filter((_, i) => i !== index));
  };

  const handleSave = (): void => {
    onSave(barcodes);
  };

  return (
    <Modal show={show} centered onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title>Add Barcode</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="mb-3 d-flex gap-2">
          <Form.Control
            type="text"
            placeholder="Enter barcode"
            value={barcodeInput}
            onChange={(e) => setBarcodeInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddBarcode()}
          />
          <Button
            size="sm"
            variant="primary"
            onClick={handleAddBarcode}
            disabled={!barcodeInput.trim()}
          >
            Add
          </Button>
        </div>

        <div className="table-responsive">
          <Table hover className="mb-0 align-middle">
            <thead>
              <tr>
                <th className="ps-4" style={{ width: '75%' }}>Barcode</th>
                <th className="text-end pe-4" style={{ width: '25%' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {barcodes.map((barcode, index) => (
                <tr key={index}>
                  <td className="ps-4 text-break">{barcode}</td>
                  <td className="text-end pe-4">
                    <Button
                      variant="outline-danger"
                      size="sm"
                      className="px-3"
                      onClick={() => handleRemoveBarcode(index)}
                    >
                      X
                    </Button>
                  </td>
                </tr>
              ))}
              {barcodes.length === 0 && (
                <tr>
                  <td colSpan={3} className="text-center text-muted py-3">
                    No barcodes added yet
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </Modal.Body>
      <Modal.Footer className='mt-3'>
        <Button
          variant="primary"
          onClick={handleSave}
          disabled={barcodes.length === 0}
        >
          Save Changes
        </Button>
          <Button variant="secondary" onClick={onHide}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};


const InventoryItemEdit: React.FC = () => {
  const { inventoryItemId } = useParams<{ inventoryItemId: string }>();
  const navigate = useNavigate();

  const [item, setItem] = useState<IInventoryItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [validated, setValidated] = useState(false);

  // ================ barcode modal state ================
  const [showModal, setShowModal] = useState<boolean>(false);
  const [barcodes, setBarcodes] = useState<string[]>([]);

  const handleSaveBarcodes = async (barcodesArray: string[]): Promise<void> => {
     setBarcodes(barcodesArray);
    if (!item || !item.inventoryItemId) {
      toast.error('Item not found or invalid.');
      return;
    }
    try {
      const result = await APIs.inventoryItems.addBarCodes(item.inventoryItemId, barcodesArray);
      if (result) {
        toast.success('Barcodes added successfully!');
      } else {
        toast.error('Failed to add barcodes.');
      }
    } catch (error) {
      console.error('Failed to save barcodes:', error);
      toast.error('An error occurred while saving barcodes.');
    } finally{
        setShowModal(false); 
    }
  };

  const handleOpenBarcodeModal = async (): Promise<void> => {
    setShowModal(true);
    if (!item || !item.inventoryItemId) {
      toast.error('Item not found or invalid.');
      return;
    }
    try {
      const result = await APIs.inventoryItems.getBarCodes(item.inventoryItemId);
      console.log('Fetched barcodes:', result);
      if (result && result.length > 0) {
        const barcodeStrings = result.map((barcodeObj: BarcodeObj) => barcodeObj.barcode); // Extract barcode strings
        setBarcodes(barcodeStrings);
      } else {
        setBarcodes([]);
      }
    } catch (error) {
      console.error('Failed to fetch barcodes:', error);
      toast.error('An error occurred');
    }
  }
  // ================ barcode modal state ================

  useEffect(() => {
    const fetchItem = async () => {
      try {
        if (inventoryItemId) {
          const response = await APIs.inventoryItems.getById(Number(inventoryItemId));
          setItem(response);
        }
      } catch (error) {
        console.error('Error fetching inventory item:', error);
        toast.error('Failed to load inventory item.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchItem();
  }, [inventoryItemId]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    if (!item) return;

    const newValue =
      ['quantity'].includes(name)
        ? parseInt(value, 10) || 0
        : ['weightKg', 'lengthCm', 'widthCm', 'heightCm', 'declaredValue'].includes(name)
          ? parseFloat(value) || undefined
          : value;

    const updated: IInventoryItem = {
      ...item,
      [name]: newValue,
    };

    // Auto-compute volume if all dimensions are provided
    if (updated.lengthCm && updated.widthCm && updated.heightCm) {
      updated.volumeCm3 = +(updated.lengthCm * updated.widthCm * updated.heightCm).toFixed(2);
    }

    setItem(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;

    if (form.checkValidity() === false || !item) {
      e.stopPropagation();
      setValidated(true);
      return;
    }

    try {
      const resultId = await APIs.inventoryItems.update(item);
      if (resultId > 0) {
        setShowSuccess(true);
        toast.success('Inventory item updated successfully!');
        setTimeout(() => navigate('/inventoryItems'), 1500);
      } else {
        toast.error('Failed to save inventory item.');
      }
    } catch (error) {
      console.error('Failed to save inventory item:', error);
      toast.error('An error occurred while saving.');
    }
  };

  if (isLoading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
        <Spinner animation="border" variant="primary" />
      </Container>
    );
  }

  if (!item) {
    return (
      <Container className="py-4">
        <Alert variant="danger" className="text-center">
          Inventory item not found.
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <Row className="justify-content-center">
        <Col xl={10} lg={12}>
          <Card className="border-1 shadow-lg rounded-3 overflow-hidden">
            <Card.Header className="bg-light text-dark py-2">
              <div className="d-flex align-items-center">
                <Button
                  variant="link"
                  className="text-dark me-3 p-0"
                  onClick={() => navigate('/inventoryItems')}
                >
                  <ArrowLeft size={24} />
                </Button>
                <BoxSeam className="me-3" size={24} />
                <h4 className="mb-0 fw-bold">Edit Inventory Item</h4>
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
                  <span className="fw-medium">Inventory item updated successfully!</span>
                </Alert>
              )}

              <Form noValidate validated={validated} onSubmit={handleSubmit}>
                {/* Item Info */}
                <div className="mb-4">
                  <h5 className="text-secondary mb-3">
                    <ClipboardCheck className="me-2 text-primary" size={18} />
                    Item Details
                  </h5>
                  <Row className="g-3">
                    <Col md={6}>
                      <FloatingLabel controlId="itemName" label="Item Name">
                        <Form.Control
                          type="text"
                          name="itemName"
                          value={item.itemName}
                          onChange={handleChange}
                          required
                        />
                        <Form.Control.Feedback type="invalid">
                          Item name is required.
                        </Form.Control.Feedback>
                      </FloatingLabel>
                    </Col>
                    <Col md={6}>
                      <FloatingLabel controlId="itemType" label="Item Type">
                        <Form.Control
                          type="text"
                          name="itemType"
                          value={item.itemType || ''}
                          onChange={handleChange}
                        />
                      </FloatingLabel>
                    </Col>
                  </Row>
                </div>

                {/* Specifications */}
                <div className="mb-4">
                  <h5 className="text-secondary mb-3">
                    <Tag className="me-2 text-primary" size={18} />
                    Specifications
                  </h5>
                  <Row className="g-3">
                    <Col md={6}>
                      <FloatingLabel controlId="quantity" label="Quantity">
                        <Form.Control
                          type="number"
                          name="quantity"
                          value={item.quantity}
                          onChange={handleChange}
                          min={0}
                          required
                        />
                        <Form.Control.Feedback type="invalid">
                          Quantity is required.
                        </Form.Control.Feedback>
                      </FloatingLabel>
                    </Col>
                    <Col md={6}>
                      <FloatingLabel controlId="declaredValue" label="Declared Value">
                        <Form.Control
                          type="number"
                          name="declaredValue"
                          value={item.declaredValue ?? ''}
                          onChange={handleChange}
                        />
                      </FloatingLabel>
                    </Col>
                  </Row>
                </div>

                {/* Dimensions */}
                <div className="mb-4">
                  <h5 className="text-secondary mb-3">
                    <Rulers className="me-2 text-primary" size={18} />
                    Dimensions (cm)
                  </h5>
                  <Row className="g-3">
                    <Col md={4}>
                      <FloatingLabel controlId="lengthCm" label="Length">
                        <Form.Control
                          type="number"
                          name="lengthCm"
                          value={item.lengthCm ?? ''}
                          onChange={handleChange}
                        />
                      </FloatingLabel>
                    </Col>
                    <Col md={4}>
                      <FloatingLabel controlId="widthCm" label="Width">
                        <Form.Control
                          type="number"
                          name="widthCm"
                          value={item.widthCm ?? ''}
                          onChange={handleChange}
                        />
                      </FloatingLabel>
                    </Col>
                    <Col md={4}>
                      <FloatingLabel controlId="heightCm" label="Height">
                        <Form.Control
                          type="number"
                          name="heightCm"
                          value={item.heightCm ?? ''}
                          onChange={handleChange}
                        />
                      </FloatingLabel>
                    </Col>
                  </Row>
                  {item.volumeCm3 != null && (
                    <div className="mt-2 text-muted small ps-1">
                      📦 Volume: <strong>{item.volumeCm3} cm³</strong>
                    </div>
                  )}
                </div>

                {/* Additional Fields */}
                <Row className="g-3 mb-4">
                  <Col md={6}>
                    <FloatingLabel controlId="natureOfGoods" label="Nature of Goods">
                      <Form.Control
                        type="text"
                        name="natureOfGoods"
                        value={item.natureOfGoods || ''}
                        onChange={handleChange}
                      />
                    </FloatingLabel>
                  </Col>
                  <Col md={6}>
                    <FloatingLabel controlId="weightKg" label="Weight (kg)">
                      <Form.Control
                        type="number"
                        name="weightKg"
                        value={item.weightKg ?? ''}
                        onChange={handleChange}
                      />
                    </FloatingLabel>
                  </Col>
                </Row>

                <FloatingLabel
                  controlId="specialInstructions"
                  label="Special Instructions"
                  className="mb-4"
                >
                  <Form.Control
                    as="textarea"
                    name="specialInstructions"
                    value={item.specialInstructions || ''}
                    onChange={handleChange}
                    style={{ height: '100px' }}
                  />
                </FloatingLabel>

                <div className="d-flex justify-content-end gap-3">
                  <Button
                  size="sm"
                    className="edit-button"
                    onClick={() => handleOpenBarcodeModal()}
                  >
                    <BsUpcScan size={16} className='me-2'/> Add Barcode
                  </Button>
                  <Button size="sm" variant="outline-secondary" onClick={() => navigate('/inventoryItems')}>
                    Cancel
                  </Button>
                  <Button size="sm" type="submit" variant="primary">
                    Save Changes
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>


        {/* <AddBarcodeModal
          show={showModal}
          onHide={() => setShowModal(false)}
          onSave={handleSaveBarcodes}
        /> */}

        <AddBarcodeModal
          show={showModal}
          onHide={() => setShowModal(false)}
          onSave={handleSaveBarcodes}
          barcodes={barcodes}
          setBarcodes={setBarcodes}
        />



      </Row>
    </Container>
  );
};

export default InventoryItemEdit;
