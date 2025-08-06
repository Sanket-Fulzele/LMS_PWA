import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Card, Form, Button, Spinner, Alert, FloatingLabel, Row, Col } from 'react-bootstrap';
import { APIs } from '../../services/HttpService';
import { UserRole } from '../../interfaces/UserRole';
import { User } from '../../interfaces/User';
import { Role } from '../../interfaces/allInterface';

const EditUserRole: React.FC = () => {
  const { userRoleId } = useParams<{ userRoleId: string }>();
  const navigate = useNavigate();

  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!userRoleId || isNaN(Number(userRoleId))) {
          setError('Invalid role ID.');
          setLoading(false);
          return;
        }

        const [roleData, usersData, rolesData] = await Promise.all([
          APIs.userRoles.getById(Number(userRoleId)),
          APIs.users.getAll(),
          APIs.role.getRoleslist()
        ]);

        if (roleData) {
          setUserRole(roleData);
        } else {
          setError('User role not found.');
        }

        setUsers(usersData);
        setRoles(rolesData);

      } catch (err) {
        console.error('Error fetching user role:', err);
        setError('Failed to load user role details.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userRoleId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!userRole) return;
    const { name, value } = e.target;
    setUserRole({ ...userRole, [name]: parseInt(value, 10) || 0 });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userRole) return;

    try {
      setSaving(true);
      await APIs.userRoles.update(userRole.userRoleId, userRole);
      navigate('/user-roles'); // redirect after save
    } catch (err) {
      console.error('Error updating user role:', err);
      setError('Failed to update user role.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3 text-muted">Loading user role details...</p>
      </div>
    );
  }

  return (
    <Container className="py-4">
      <Card className="shadow-sm p-4">
        <h3 className="mb-4">Edit User Role</h3>

        {error && <Alert variant="danger">{error}</Alert>}

        {userRole ? (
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
                </FloatingLabel>
              </Col>
            </Row>

            <div className="d-flex justify-content-end gap-2">

              <Button size="sm" type="submit" variant="primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => navigate('/user-roles')}
                disabled={saving}
              >
                Cancel
              </Button>
            </div>
          </Form>
        ) : (
          !error && (
            <Alert variant="warning" className="mt-3">
              No user role data found.
            </Alert>
          )
        )}
      </Card>
    </Container>
  );
};

export default EditUserRole;
