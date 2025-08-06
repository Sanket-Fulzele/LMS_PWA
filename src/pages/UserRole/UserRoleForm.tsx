import React, { useState, useEffect } from 'react';
import { UserRole } from '../../interfaces/UserRole';
import { User } from '../../interfaces/User';
import { Role } from '../../interfaces/allInterface';
import { Form, Button, Card, Container, FloatingLabel, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { PersonCheck, PersonFill, ShieldFill, ArrowLeft } from 'react-bootstrap-icons';
import { useNavigate } from 'react-router-dom';
import { APIs } from '../../services/HttpService';
import './UserRoleForm.css';

const UserRoleForm: React.FC = () => {
  const [userRole, setUserRole] = useState<UserRole>({
    userRoleId: 0,
    userId: 0,
    roleId: 0
  });

  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  // Fetch users & roles from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersData, rolesRes] = await Promise.all([
          APIs.users.getAll(),
          APIs.role.getRoleslist()
        ]);
        setUsers(usersData);
        setRoles(rolesRes); // unwrap AxiosResponse here
      } catch (err) {
        console.error('Error loading data:', err);
        setError('Failed to load users or roles.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);


  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setUserRole({ ...userRole, [name]: parseInt(value, 10) || 0 });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      setSaving(true);
      await APIs.userRoles.add(userRole);
      navigate('/user-roles'); // redirect after success
    } catch (err) {
      console.error('Error assigning user role:', err);
      setError('Failed to assign user role. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" />
        <p className="mt-3 text-muted">Loading users and roles...</p>
      </div>
    );
  }

  return (
    <Container className="py-4">
      <Row className="justify-content-center">
        <Col md={8} lg={6}>
          <Card className="shadow-sm border-0">
            <Card.Header className="bg-light text-dark d-flex align-items-center">
              <Button
                variant="link"
                className="text-dark me-2 p-0"
                onClick={() => navigate(-1)}
                style={{ width: '30px' }}
              >
                <ArrowLeft size={20} />
              </Button>
              <h3 className="mb-0 d-flex align-items-center">
                <PersonCheck className="me-2" />
                Assign Role to User
              </h3>
            </Card.Header>

            <Card.Body>
              {error && (
                <Alert variant="danger" onClose={() => setError(null)} dismissible>
                  {error}
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <FloatingLabel controlId="userId" label="Select User" className="mb-3">
                      <Form.Select
                        name="userId"
                        value={userRole.userId || ''}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Choose user...</option>
                        {users.map(user => (
                          <option key={user.userId} value={user.userId}>
                            #{user.userId} - {user.username}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Text className="text-muted">
                        <PersonFill className="me-1" />
                        Select the user to assign role
                      </Form.Text>
                    </FloatingLabel>
                  </Col>
                  <Col md={6}>
                    <FloatingLabel controlId="roleId" label="Select Role" className="mb-3">
                      <Form.Select
                        name="roleId"
                        value={userRole.roleId || ''}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Choose role...</option>
                        {roles.map(role => (
                          <option key={role.roleId} value={role.roleId}>
                            {role.roleName}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Text className="text-muted">
                        <ShieldFill className="me-1" />
                        Select role to assign
                      </Form.Text>
                    </FloatingLabel>
                  </Col>
                </Row>

                <div className="d-flex justify-content-end mt-4 gap-2">

                  <Button
                    size="sm"
                    variant="primary"
                    type="submit"
                    disabled={!userRole.userId || !userRole.roleId || saving}
                  >
                    {saving ? (
                      <>
                        <Spinner as="span" animation="border" size="sm" /> Saving...
                      </>
                    ) : (
                      'Assign Role'
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline-secondary"
                    className="me-md-2 "
                    onClick={() => navigate(-1)}
                    disabled={saving}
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

export default UserRoleForm;
