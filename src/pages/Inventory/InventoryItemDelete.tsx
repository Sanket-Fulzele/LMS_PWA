import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Card, Container, Alert, Modal, Spinner } from 'react-bootstrap';
import { BoxSeam, ArrowLeft, ExclamationTriangleFill, TrashFill, CheckCircleFill } from 'react-bootstrap-icons';
import { toast } from 'react-toastify';
import { APIs } from '../../services/HttpService';
import { IInventoryItem } from '../../interfaces/InventoryItem';

const InventoryItemDelete: React.FC = () => {
  const { inventoryItemId } = useParams<{ inventoryItemId: string }>();
  const navigate = useNavigate();

  const [item, setItem] = useState<IInventoryItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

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

  const handleDelete = async () => {
    if (!inventoryItemId) return;

    try {
      const result = await APIs.inventoryItems.delete(Number(inventoryItemId));
      if (result > 0) {
        setShowConfirm(false);
        setShowSuccess(true);
        toast.success('Inventory item deleted successfully!');
        setTimeout(() => navigate('/inventoryItems'), 1500);
      } else {
        toast.error('Failed to delete inventory item.');
      }
    } catch (error) {
      console.error('Delete failed:', error);
      toast.error('An error occurred while deleting.');
    }
  };

  if (isLoading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
        <Spinner animation="border" variant="danger" />
      </Container>
    );
  }

  if (!item) {
    return (
      <Container className="py-4">
        <Alert variant="danger" className="text-center">
          Inventory item not found.
        </Alert>
        <div className="text-center">
          <Button variant="outline-secondary" onClick={() => navigate('/inventoryItems')}>
            Back to Inventory
          </Button>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      {showSuccess && (
        <Alert
          variant="success"
          onClose={() => setShowSuccess(false)}
          dismissible
          className="position-fixed top-0 end-0 m-3 shadow"
        >
          <CheckCircleFill className="me-2" />
          Inventory item "{item.itemName}" deleted successfully.
        </Alert>
      )}

      <Card className="shadow-lg border-1 rounded-lg overflow-hidden">
        <Card.Header className="bg-white border-bottom py-3 px-4">
          <div className="d-flex align-items-center">
            <Button
              variant="link"
              className="text-secondary me-3 p-0"
              onClick={() => navigate(-1)}
              aria-label="Go back"
            >
              <ArrowLeft size={24} />
            </Button>
            <div>
              <h4 className="mb-0 d-flex align-items-center">
                <ExclamationTriangleFill className="me-3 text-danger" size={28} />
                Delete Inventory Item
              </h4>
              <p className="mb-0 small text-muted">
                Item ID: #{item.inventoryItemId}
              </p>
            </div>
          </div>
        </Card.Header>

        <Card.Body className="p-4">
          <div className="alert alert-danger">
            <div className="d-flex align-items-center mb-3">
              <ExclamationTriangleFill size={24} className="text-danger me-3" />
              <h5 className="mb-0">Warning: This action cannot be undone</h5>
            </div>
            <p>
              Deleting this item will permanently remove it from the system. 
              Please confirm that you wish to proceed.
            </p>
            <ul>
              <li>Item Name: <strong>{item.itemName}</strong></li>
              <li>Description: <strong>{item.itemDescription}</strong></li>
              <li>Quantity: <strong>{item.quantity}</strong></li>
            </ul>
          </div>

          <div className="d-flex justify-content-between border-top pt-4">
            <Button
              variant="outline-secondary"
              onClick={() => navigate(-1)}
              className="px-4"
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => setShowConfirm(true)}
              className="px-4 d-flex align-items-center"
            >
              <TrashFill className="me-2" />
              Delete Item
            </Button>
          </div>
        </Card.Body>
      </Card>

      {/* Confirmation Modal */}
      <Modal show={showConfirm} onHide={() => setShowConfirm(false)} centered>
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="d-flex align-items-center">
            <ExclamationTriangleFill className="me-2 text-danger" />
            Confirm Deletion
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to permanently delete <strong>{item.itemName}</strong>?</p>
          <p className="text-muted">This action cannot be undone.</p>
        </Modal.Body>
        <Modal.Footer className="border-0">
          <Button variant="outline-secondary" onClick={() => setShowConfirm(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Confirm Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default InventoryItemDelete;
