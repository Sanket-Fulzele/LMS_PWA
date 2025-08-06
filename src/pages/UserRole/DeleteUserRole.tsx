import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Card, Button, Alert, Spinner } from 'react-bootstrap';
import { APIs } from '../../services/HttpService';
import { UserRole } from '../../interfaces/UserRole';
import { User } from '../../interfaces/User';
import { Role } from '../../interfaces/allInterface';

const DeleteUserRole: React.FC = () => {
  const { userRoleId } = useParams<{ userRoleId: string }>();
  const navigate = useNavigate();

  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!userRoleId || isNaN(Number(userRoleId))) {
          setError('Invalid role ID.');
          setLoading(false);
          return;
        }

        const userRoleData = await APIs.userRoles.getById(Number(userRoleId));
        if (!userRoleData) {
          setError('User role not found.');
          setLoading(false);
          return;
        }

        setUserRole(userRoleData);

        // Fetch related User and Role details
        const [userData, roleData] = await Promise.all([
          APIs.users.getAll().then(users =>
            users.find(u => u.userId === userRoleData.userId) || null
          ),
          APIs.role.getRoleslist().then(roles =>
            roles.find(r => r.roleId === userRoleData.roleId) || null
          ),
        ]);

        setUser(userData);
        setRole(roleData);

      } catch (err) {
        console.error('Error fetching user role:', err);
        setError('Failed to load user role details.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userRoleId]);

  const handleDelete = async () => {
    if (!userRoleId) return;

    try {
      setDeleting(true);
      await APIs.userRoles.delete(Number(userRoleId));
      navigate('/user-roles');
    } catch (err) {
      console.error('Error deleting user role:', err);
      setError('Failed to delete user role.');
    } finally {
      setDeleting(false);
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
        <h3 className="mb-4">Delete User Role</h3>

        {error && <Alert variant="danger">{error}</Alert>}

        {userRole ? (
          <>
            <p>
              Are you sure you want to delete the assignment{' '}
              <strong>#{userRole.userRoleId}</strong> for{' '}
              <strong>{user ? `${user.username} (${user.email})` : `User #${userRole.userId}`}</strong>{' '}
              with the role{' '}
              <strong>{role ? role.roleName : `Role #${userRole.roleId}`}</strong>?
            </p>
            <div className="d-flex justify-content-between">
              <Button
                variant="secondary"
                onClick={() => navigate('/user-roles')}
                disabled={deleting}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </Button>
            </div>
          </>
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

export default DeleteUserRole;
