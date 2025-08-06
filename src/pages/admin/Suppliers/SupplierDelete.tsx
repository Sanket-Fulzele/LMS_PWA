// src/components/Supplier/SupplierDelete.tsx
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Card, Button, Alert, Spinner } from 'react-bootstrap';
import { APIs } from '../../../services/HttpService';

const SupplierDelete: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleDelete = async () => {
    if (!id) return;
    try {
      setLoading(true);
      await APIs.supplier.delete(Number(id));
      setSuccess(true);
      setTimeout(() => navigate('/supplier'), 1500); // redirect after success
    } catch (err) {
      console.error(err);
      setError('Failed to delete supplier. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-4">
      <Card className="shadow-sm">
        <Card.Header className="bg-danger text-white">
          Delete Supplier - ID: {id}
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success ? (
            <Alert variant="success">Supplier deleted successfully!</Alert>
          ) : (
            <>
              <p>Are you sure you want to delete this supplier?</p>
              <div className="d-flex gap-2">
                <Button
                  variant="danger"
                  onClick={handleDelete}
                  disabled={loading}
                >
                  {loading ? <Spinner size="sm" animation="border" /> : 'Yes, Delete'}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => navigate('/supplier')}
                  disabled={loading}
                >
                  Cancel
                </Button>
              </div>
            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default SupplierDelete;
