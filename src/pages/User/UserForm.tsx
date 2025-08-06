import React, { useState, useEffect } from 'react';
import { User } from '../../interfaces/User';
import { Role } from '../../interfaces/allInterface';
import { APIs } from '../../services/HttpService';
import {
  Form, Button, Card, Container, FloatingLabel,
  Row, Col, Alert, Spinner
} from 'react-bootstrap';
import {
  ArrowLeft, CheckCircleFill
} from 'react-bootstrap-icons';
import { useNavigate } from 'react-router-dom';
import './UserForm.css';

const UserForm: React.FC = () => {
  const [user, setUser] = useState<User>({
    userId: 0,
    username: '',
    passwordHash: '',
    email: '',
    phone: '',
    isActive: true,
    roles: [],
    profileImage: null
  });

  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const roles = await APIs.role.getRoleslist();
        setAvailableRoles(roles);
      } catch (error) {
        console.error("Error fetching roles", error);
      } finally {
        setLoadingRoles(false);
      }
    };
    fetchRoles();
  }, []);

  const validateField = (name: string, value: string): string => {
    switch (name) {
      case 'username':
        if (!value.trim()) return 'Username is required';
        if (value.length < 3) return 'Username must be at least 3 characters';
        return '';
      case 'passwordHash':
        if (!user.userId && !value) return 'Password is required';
        if (value && value.length < 8) return 'Password must be at least 8 characters';
        return '';
      case 'email':
        if (!value) return 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Invalid email';
        return '';
      default:
        return '';
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    ['username', 'passwordHash', 'email'].forEach(key => {
      const error = validateField(key, user[key as keyof User] as string);
      if (error) errors[key] = error;
    });
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUser(prev => ({ ...prev, [name]: value }));
    setShowSuccess(false);
    if (touchedFields[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: validateField(name, value)
      }));
    }
  };

  const handleRoleToggle = (roleId: number) => {
    setUser(prev => {
      const newRoles = prev.roles.includes(roleId)
        ? prev.roles.filter(id => id !== roleId)
        : [...prev.roles, roleId];
      return { ...prev, roles: newRoles };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setTouchedFields({ username: true, passwordHash: true, email: true });

    if (!validateForm()) return;

    try {
      const payload = {
        username: user.username,
        passwordHash: user.passwordHash,
        email: user.email,
        phone: user.phone,
        isActive: true,
        roleId: user.roles[0],
        primaryAddressId: user.primaryAddressId || 0,
        billingAddressId: user.billingAddressId || 0,
        pickUpAddressId: user.pickUpAddressId || 0,
        deliverAddressId: user.deliverAddressId || 0,
        roles: [],
      };

      let newUserId: number = await APIs.users.add(payload);

      setUser(prev => ({ ...prev, userId: newUserId }));
      setShowSuccess(true);
      setTimeout(() => navigate('/users'), 1000);
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || "Failed to save user.");
    }
  };

  useEffect(() => {
    if (user.userId) {
      setTouchedFields({
        username: true,
        passwordHash: true,
        email: true
      });
    }
  }, [user.userId]);


  return (
    <Container className="user-form-container">
      <Button variant="link" className="mb-3" onClick={() => navigate(-1)} size="sm">
        <ArrowLeft className="me-2" /> Back to Users
      </Button>

      <Row className="justify-content-center">
        <Col xl={10}>
          <Card className="shadow-lg border-0">
            <Card.Header>
              <h4>{user.userId ? 'Edit User' : 'Create New User'}</h4>
            </Card.Header>
            <Card.Body>
              {errorMessage && <Alert variant="danger">{errorMessage}</Alert>}
              {showSuccess && <Alert variant="success">User saved successfully!</Alert>}

              <Form onSubmit={handleSubmit}>
                <Row className="g-3 mb-4">
                  <Col md={6}>
                    <FloatingLabel label="Username">
                      <Form.Control
                        type="text"
                        name="username"
                        value={user.username}
                        onChange={handleChange}
                        required
                        isInvalid={!!formErrors.username}
                      />
                      <Form.Control.Feedback type="invalid">
                        {formErrors.username}
                      </Form.Control.Feedback>
                    </FloatingLabel>
                  </Col>
                  <Col md={6}>
                    <FloatingLabel label="Password">
                      <Form.Control
                        type="password"
                        name="passwordHash"
                        value={user.passwordHash}
                        onChange={handleChange}
                        required={!user.userId}
                        isInvalid={!!formErrors.passwordHash}
                      />
                      <Form.Control.Feedback type="invalid">
                        {formErrors.passwordHash}
                      </Form.Control.Feedback>
                    </FloatingLabel>
                  </Col>
                  <Col md={6}>
                    <FloatingLabel label="Email">
                      <Form.Control
                        type="email"
                        name="email"
                        value={user.email}
                        onChange={handleChange}
                        required
                        isInvalid={!!formErrors.email}
                      />
                      <Form.Control.Feedback type="invalid">
                        {formErrors.email}
                      </Form.Control.Feedback>
                    </FloatingLabel>
                  </Col>
                  <Col md={6}>
                    <FloatingLabel label="Phone">
                      <Form.Control
                        type="tel"
                        name="phone"
                        value={user.phone}
                        onChange={handleChange}
                      />
                    </FloatingLabel>
                  </Col>
                </Row>

                <h5>User Roles</h5>
                {loadingRoles ? (
                  <Spinner animation="border" />
                ) : (
                  <Row>
                    {availableRoles.map(role => (
                      <Col key={role.roleId} sm={6} lg={3}>
                        <div
                          className={`role-card ${user.roles.includes(role.roleId) ? 'active' : ''}`}
                          onClick={() => handleRoleToggle(role.roleId)}
                        >
                          <h6>{role.roleName}</h6>
                          <small>{role.description || 'No description'}</small>
                          {user.roles.includes(role.roleId) && (
                            <CheckCircleFill className="role-check-icon" />
                          )}
                        </div>
                      </Col>
                    ))}
                  </Row>
                )}

                <div className="mt-4">
                  <Button type="submit" variant="primary">
                    {user.userId ? 'Update User' : 'Create User'}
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

export default UserForm;
