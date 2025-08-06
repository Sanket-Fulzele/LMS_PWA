import React, { useState } from 'react';
import { Role } from '../../interfaces/Role';
import { Form, Button, Card, Container, FloatingLabel, Alert, Col, Row } from 'react-bootstrap';
import { ShieldFill, ArrowLeft, InfoCircleFill, CheckCircleFill } from 'react-bootstrap-icons';
import { useNavigate } from 'react-router-dom';
import { APIs } from '../../services/HttpService';

const RoleForm: React.FC = () => {
  const [role, setRole] = useState<Role>({
    roleId: 0,
    roleName: '',
    description: ''
  });

  const [showSuccess, setShowSuccess] = useState(false);
  const [formErrors, setFormErrors] = useState<{ roleName?: string }>({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validateForm = (): boolean => {
    const errors: { roleName?: string } = {};
    if (!role.roleName.trim()) {
      errors.roleName = 'Role name is required';
    } else if (role.roleName.length < 3) {
      errors.roleName = 'Role name must be at least 3 characters';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setRole({ ...role, [name]: value });
    setShowSuccess(false);

    if (formErrors.roleName) {
      setFormErrors({});
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      const response = await APIs.role.addRole(role);
      console.log("API Response:", response.data);
      setShowSuccess(true);

      setTimeout(() => {
        navigate('/roles'); // Redirect back to roles list
      }, 1500);
    } catch (error) {
      console.error("Failed to add role:", error);
      setFormErrors({ roleName: "Failed to save role. Try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-4">
      <Row className="justify-content-center">
        <Col xl={8} lg={10}>
          <Card className="shadow-lg border-1 rounded-lg overflow-hidden">
            <Card.Header className="bg-white border-bottom pb-2 px-4">
              <Button
                variant="link"
                className="text-secondary me-3 p-0 pb-3"
                onClick={() => navigate(-1)}
                aria-label="Go back"
              >
                <ArrowLeft size={24} />
                <span>Back</span>
              </Button>
              <div className="d-flex align-items-center">

                <div>
                  <h2 className="mb-0 d-flex align-items-center">
                    <ShieldFill className="me-3 text-primary" size={28} />
                    {role.roleId ? 'Edit System Role' : 'Create New Role'}
                  </h2>
                  <p className="mb-0 small text-muted">
                    {role.roleId ? 'Update role details' : 'Define a new role and its permissions'}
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
                    Success! Role created.
                  </Alert.Heading>
                  <p className="mb-0">
                    {role.roleName} has been added to the system.
                  </p>
                </Alert>
              )}

              <Form onSubmit={handleSubmit} noValidate>
                <Row className="g-3 mb-2">
                  <Col md={6}>
                    <FloatingLabel controlId="roleName" label="Role Name" className="mb-3">
                      <Form.Control
                        type="text"
                        name="roleName"
                        placeholder="Role Name"
                        value={role.roleName}
                        onChange={handleChange}
                        required
                        autoFocus
                        isInvalid={!!formErrors.roleName}
                        disabled={loading}
                        className="border-2"
                        style={{ boxShadow: 'none' }}
                      />
                      <Form.Control.Feedback type="invalid">
                        {formErrors.roleName}
                      </Form.Control.Feedback>
                      <Form.Text className="text-muted d-flex align-items-center mt-1">
                        <InfoCircleFill className="me-2 text-primary" size={14} />
                        Use title case (e.g., "Fleet Manager")
                      </Form.Text>
                    </FloatingLabel>
                  </Col>
                </Row>

                <FloatingLabel controlId="description" label="Description" className="mb-4">
                  <Form.Control
                    as="textarea"
                    name="description"
                    placeholder="Description"
                    value={role.description}
                    onChange={handleChange}
                    // style={{ height: '100px' }}
                    rows={3}
                    disabled={loading}
                    className="border-2"
                    style={{ boxShadow: 'none' }}
                  />
                  <Form.Text className="text-muted">
                    Describe the purpose and scope of this role
                  </Form.Text>
                </FloatingLabel>

                <div className="d-flex justify-content-end border-top pt-4 gap-2">

                  <Button
                    size="sm"
                    variant="primary"
                    type="submit"
                    disabled={!role.roleName.trim() || loading}
                    className=""
                  >
                    {loading ? "Saving..." : "Create Role"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline-secondary"
                    onClick={() => navigate(-1)}
                    className=""
                    disabled={loading}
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

export default RoleForm;
