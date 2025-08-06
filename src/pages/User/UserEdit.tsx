import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User } from '../../interfaces/User';
import { APIs } from '../../services/HttpService';
import { Form, Button, Card, Container, FloatingLabel, Row, Col, Alert, Badge, Stack, Spinner } from 'react-bootstrap';
import {
  ArrowLeft,
  ShieldFill,
  CheckCircleFill,
  ToggleOn,
  ToggleOff,
  PersonCircle,
  PencilSquare
} from 'react-bootstrap-icons';
import './UserEdit.css';

interface Role {
  roleId: number;
  roleName: string;
  description?: string;
}

const UserEdit: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const userData: any = await APIs.users.getById(Number(userId));
        const rolesData = await APIs.role.getRoleslist();

        // Normalize the user data to ensure roles is always an array of numbers
        if (!Array.isArray(userData.roles)) {
          if (userData.roles) {
            userData.roles = [Number(userData.roles)];
          } else {
            userData.roles = [];
          }
        }

        setUser(userData as User);
        setAvailableRoles(rolesData);
      } catch (error) {
        console.error("Error fetching user data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUser(prev => prev ? { ...prev, [name]: value } : prev);
  };

  const handleRoleToggle = (roleId: number) => {
    if (!user) return;
    
    setUser(prev => {
      if (!prev) return null;
      const newRoles = prev.roles.includes(roleId)
        ? prev.roles.filter(id => id !== roleId)
        : [...prev.roles, roleId];
      return { ...prev, roles: newRoles };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      setSaving(true);
      await APIs.users.update(user);
      setShowSuccess(true);
      setTimeout(() => navigate('/users'), 1500);
    } catch (error) {
      console.error("Error updating user:", error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3 text-muted">Loading user details...</p>
      </Container>
    );
  }

  if (!user) {
    return (
      <Container className="py-4">
        <Alert variant="danger" className="shadow-sm">
          <Alert.Heading>User not found</Alert.Heading>
          <p>The requested user does not exist in our system.</p>
          <Button variant="outline-danger" onClick={() => navigate('/users')}>
            Return to Users List
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <Button
        variant="light"
        className="mb-4 d-flex align-items-center back-button"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft className="me-2" size={18} />
        Back to Users
      </Button>

      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white border-0 py-4">
          <div className="d-flex align-items-center">
            <div className="bg-primary bg-opacity-10 p-3 rounded-circle me-3">
              <PersonCircle size={40} className="text-primary" />
            </div>
            <div>
              <h2 className="mb-1 d-flex align-items-center">
                Edit User
                <Badge bg="light" text="primary" className="ms-2 fs-6 fw-normal">
                  ID: {user.userId}
                </Badge>
              </h2>
            </div>
          </div>
        </Card.Header>

        <Card.Body className="p-4">
          {showSuccess && (
            <Alert
              variant="success"
              onClose={() => setShowSuccess(false)}
              dismissible
              className="border-0 shadow-sm mb-4 d-flex align-items-center"
            >
              <CheckCircleFill className="me-2 flex-shrink-0" size={24} />
              <div>
                <Alert.Heading className="mb-1">Changes saved successfully!</Alert.Heading>
                <p className="mb-0">User {user.username} has been updated.</p>
              </div>
            </Alert>
          )}

          <Form onSubmit={handleSubmit}>
            <Row className="g-3 mb-4">
              <Col md={6}>
                <FloatingLabel controlId="username" label="Username" className="mb-3">
                  <Form.Control
                    type="text"
                    name="username"
                    placeholder="Username"
                    value={user.username}
                    onChange={handleChange}
                    required
                    disabled
                  />
                </FloatingLabel>
              </Col>

              <Col md={6}>
                <FloatingLabel controlId="email" label="Email Address" className="mb-3">
                  <Form.Control
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={user.email}
                    onChange={handleChange}
                    required
                  />
                </FloatingLabel>
              </Col>

              <Col md={6}>
                <FloatingLabel controlId="phone" label="Phone Number" className="mb-3">
                  <Form.Control
                    type="tel"
                    name="phone"
                    placeholder="Phone"
                    value={user.phone}
                    onChange={handleChange}
                  />
                </FloatingLabel>
              </Col>

              <Col md={6}>
                <FloatingLabel controlId="passwordHash" label="Password" className="mb-3">
                  <Form.Control
                    type="password"
                    name="passwordHash"
                    placeholder="Password"
                    value=""
                    onChange={handleChange}
                  />
                  <Form.Text className="text-muted">
                    Leave blank to keep current password
                  </Form.Text>
                </FloatingLabel>
              </Col>
            </Row>

            <div className="mb-4">
              <div className="d-flex align-items-center mb-3">
                <ShieldFill className="me-2 text-primary" size={20} />
                <h4 className="mb-0">User Roles</h4>
              </div>
              <Row className="g-3">
                {availableRoles.map(role => (
                  <Col key={role.roleId} xs={12} sm={6} lg={4}>
                    <div
                      className={`p-3 rounded-3 border cursor-pointer ${user.roles.includes(role.roleId)
                          ? 'border-primary bg-primary bg-opacity-10'
                          : 'border-light'
                        }`}
                      onClick={() => handleRoleToggle(role.roleId)}
                    >
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <h5 className="mb-1">{role.roleName}</h5>
                          <p className="small text-muted mb-0">{role.description}</p>
                        </div>
                        <div>
                          {user.roles.includes(role.roleId) ? (
                            <CheckCircleFill className="text-success" size={20} />
                          ) : (
                            <div className="border rounded-circle" style={{ width: 20, height: 20 }} />
                          )}
                        </div>
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>
            </div>

            <div className="mb-4 p-4 bg-light bg-opacity-10 rounded-3">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h4 className="mb-1">Account Status</h4>
                  <p className="mb-0 text-muted small">
                    {user.isActive
                      ? 'This user can currently access the system'
                      : 'This account is inactive and cannot log in'}
                  </p>
                </div>
                <div
                  className="d-flex align-items-center cursor-pointer"
                  onClick={() => setUser({ ...user, isActive: !user.isActive })}
                >
                  {user.isActive ? (
                    <ToggleOn size={40} className="text-success" />
                  ) : (
                    <ToggleOff size={40} className="text-secondary" />
                  )}
                  <Badge
                    bg={user.isActive ? 'success' : 'secondary'}
                    className="ms-2 px-3 py-2"
                  >
                    {user.isActive ? 'ACTIVE' : 'INACTIVE'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="border-top pt-4 mt-3">
              <Stack direction="horizontal" gap={3} className="flex-wrap justify-content-between">
                <Button
                  variant="outline-secondary"
                  onClick={() => navigate(-1)}
                  className="px-4"
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  type="submit"
                  disabled={saving}
                  className="px-4 d-flex align-items-center"
                >
                  {saving ? (
                    <Spinner animation="border" size="sm" className="me-2" />
                  ) : (
                    <PencilSquare className="me-2" size={18} />
                  )}
                  Save Changes
                </Button>
              </Stack>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default UserEdit;