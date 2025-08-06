import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Role } from '../../interfaces/Role';
import { Form, Button, Card, Container, FloatingLabel, Alert, Col, Row, Spinner } from 'react-bootstrap';
import { ShieldFill, ArrowLeft, CheckCircleFill } from 'react-bootstrap-icons';
import { APIs } from '../../services/HttpService';

const RoleEdit: React.FC = () => {
  const { roleId } = useParams<{ roleId: string }>();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Fetch role by ID
  useEffect(() => {
    const fetchRole = async () => {
      try {
        if (roleId) {
          const response = await APIs.role.getRoleById(Number(roleId));
          setFormData(response.data);
        }
      } catch (error) {
        console.error("Error fetching role:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRole();
  }, [roleId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => prev ? { ...prev, [name]: value } : prev);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;

    try {
      setSaving(true);
      const response = await APIs.role.updateRole(formData.roleId, formData);
      console.log("API Update Response:", response.data);
      setShowSuccess(true);

      setTimeout(() => navigate('/roles'), 1500);
    } catch (error) {
      console.error("Failed to update role:", error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading role details...</p>
      </Container>
    );
  }

  if (!formData) {
    return (
      <Container className="py-5 text-center">
        <p className="text-muted">Role not found.</p>
        <Button variant="secondary" onClick={() => navigate('/roles')}>
          Back to Roles
        </Button>
      </Container>
    );
  }

  return (
    <Container className="py-4">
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
                <ShieldFill className="me-3 text-primary" size={28} />
                Edit Role: {formData.roleName}
              </h4>
              <p className="mb-0 small text-muted">
                Role ID: #{formData.roleId} {formData.roleId === 1 && '(System Role)'}
              </p>
            </div>
          </div>
        </Card.Header>

        <Card.Body className="p-4">
          {showSuccess && (
            <Alert
              variant="success"
              onClose={() => setShowSuccess(false)}
              dismissible
              className="border-0 shadow-sm"
            >
              <Alert.Heading className="d-flex align-items-center">
                <CheckCircleFill className="me-2" />
                Role updated successfully!
              </Alert.Heading>
              <p>Changes to {formData.roleName} have been saved.</p>
            </Alert>
          )}

          <Form onSubmit={handleSubmit}>
            <Row className="g-3 mb-4">
              <Col md={6}>
                <FloatingLabel controlId="roleName" label="Role Name" className="mb-3">
                  <Form.Control
                    type="text"
                    name="roleName"
                    placeholder="Role Name"
                    value={formData.roleName}
                    onChange={handleChange}
                    required
                    disabled={formData.roleId === 1} // Prevent editing Admin name
                    className={formData.roleId === 1 ? 'bg-light' : ''}
                  />
                  {formData.roleId === 1 && (
                    <Form.Text className="text-muted">
                      System roles cannot be renamed
                    </Form.Text>
                  )}
                </FloatingLabel>
              </Col>
            </Row>

            <FloatingLabel controlId="description" label="Description" className="mb-4">
              <Form.Control
                as="textarea"
                name="description"
                placeholder="Description"
                value={formData.description}
                onChange={handleChange}
                style={{ height: '100px' }}
                required
              />
              <Form.Text className="text-muted">
                Describe the permissions and purpose of this role
              </Form.Text>
            </FloatingLabel>

            <div className="d-flex justify-content-end border-top pt-4 gap-2">

              <Button
                size="sm"
                variant="primary"
                type="submit"
                // className="px-4"
                disabled={formData.roleId === 1 && formData.roleName !== 'Admin'}
              >
                {saving ? "Saving..." : "Save Changes"}
              </Button>
              <Button
                size="sm"
                variant="outline-secondary"
                onClick={() => navigate(-1)}
                // className="px-4"
                disabled={saving}
              >
                Cancel
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default RoleEdit;
