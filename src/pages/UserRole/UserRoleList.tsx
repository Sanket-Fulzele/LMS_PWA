import React, { useEffect, useState } from 'react';
import { UserRole } from '../../interfaces/UserRole';
import { User } from '../../interfaces/User';
import { Role } from '../../interfaces/allInterface';
import { Link } from 'react-router-dom';
import { Container, Card, Table, Button, Badge, Spinner, Alert } from 'react-bootstrap';
import {
  PersonCheck,
  PlusCircle,
  PersonFill,
  ShieldFill,
  PencilFill,
  TrashFill,
  ArrowLeft,
  InfoCircle,
  ExclamationTriangle
} from 'react-bootstrap-icons';
import { APIs } from '../../services/HttpService';
import './UserRoleList.css';

const UserRoleList: React.FC = () => {
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserRoles = async () => {
      try {
        setLoading(true);
        setError(null);
        const [userRolesData, usersData, rolesData] = await Promise.all([
          APIs.userRoles.getAll(),
          APIs.users.getAll(),
          APIs.role.getRoleslist()
        ]);
        setUserRoles(userRolesData);
        setUsers(usersData);
        setRoles(rolesData);
      } catch (err: any) {
        console.error('Failed to fetch user roles:', err);
        setError(err.message || 'Could not load user role assignments. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserRoles();
  }, []);

  // helpers to resolve name from ID
  const getUserName = (userId: number) => {
    const user = users.find(u => u.userId === userId);
    return user ? `${user.username} (${user.email})` : `User #${userId}`;
    // return user ? `${user.username} ` : `User #${userId}`;
  };

  const getRoleName = (roleId: number) => {
    const role = roles.find(r => r.roleId === roleId);
    return role ? role.roleName : `Role #${roleId}`;
  };

  const handleDelete = async (userRoleId: number) => {
    if (window.confirm('Are you sure you want to delete this role assignment?')) {
      try {
        await APIs.userRoles.delete(userRoleId);
        setUserRoles(userRoles.filter(ur => ur.userRoleId !== userRoleId));
      } catch (err) {
        console.error('Failed to delete user role:', err);
        setError('Failed to delete role assignment. Please try again.');
      }
    }
  };

  return (
    <Container className="py-3 py-md-4 user-role-container">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
        <Button
          variant="outline-primary"
          as={Link as any}
          to="/dashboard"
          className="d-flex align-items-center back-button"
        >
          <ArrowLeft className="me-2" size={18} />
          Back to Dashboard
        </Button>

        <Link to="/user-roles/new" className="w-20 w-md-auto">
          <Button size="sm" variant="primary" className="assign-role-button">
            <PlusCircle className="me-2 mb-1" size={16} />
            Assign New Role
          </Button>
        </Link>
      </div>

      <Card className="shadow-sm border-0 rounded-lg overflow-hidden">
        <Card.Header className="bg-white border-0 py-3 px-3 px-md-4">
          <div className="d-flex align-items-center">
            <div className="bg-primary bg-opacity-10 p-2   me-3">
              <PersonCheck size={24} className="text-primary" />
            </div>
            <div>
              <h2 className="h4 mb-0">User Role Assignments</h2>
              <p className="d-none d-md-block text-muted small mb-0">Manage permissions and access levels</p>
            </div>
          </div>
        </Card.Header>

        <Card.Body className="p-0">
          {error && (
            <Alert 
              variant="danger" 
              className="m-3 border-0 d-flex align-items-center"
              dismissible
              onClose={() => setError(null)}
            >
              <ExclamationTriangle className="me-2 flex-shrink-0" size={20} />
              <div>{error}</div>
            </Alert>
          )}

          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </Spinner>
              <p className="mt-3 text-muted">Loading role assignments...</p>
            </div>
          ) : userRoles.length > 0 ? (
            <div className="table-responsive">
              <Table hover className="mb-0" responsive="md">
                <thead>
                  <tr className="table-light">
                    <th className="ps-3 ps-md-4">Assignment</th>
                    <th>User</th>
                    <th>Role</th>
                    <th className="text-end pe-3 pe-md-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {userRoles.map((ur) => (
                    <tr key={ur.userRoleId} className="user-role-item align-middle m-3">
                      <td className="ps-3 ps-md-4">
                        <div className="fw-semibold text-muted small">#{ur.userRoleId}</div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <Badge bg="primary" className="me-2 me-md-3 user-badge">
                            <PersonFill size={14} />
                          </Badge>
                          <div className="text-truncate">
                            <div className="fw-medium">{getUserName(ur.userId ? ur.userId : 0)}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Badge
                          bg={getRoleColor(ur.roleId)}
                          className="role-badge"
                          pill
                        >
                          <ShieldFill size={12} className="me-1" />
                          {getRoleName(ur.roleId)}
                        </Badge>
                      </td>
                      <td className="text-end pe-3 pe-md-4">
                        <div className="d-flex justify-content-end gap-2">
                          <Link to={`/user-roles/edit/${ur.userRoleId}`}>
                            <Button
                              variant="outline-primary"
                              size="lg"
                              className="d-flex align-items-center justify-content-center"
                              // style={{ width: '32px', height: '32px' }}
                              aria-label="Edit"
                              title='Edit'
                            >
                              <PencilFill size={14} />
                            </Button>
                          </Link>

                          <Button
                            variant="outline-danger"
                            size="lg"
                            className="d-flex align-items-center justify-content-center"
                            // style={{ width: '32px', height: '32px' }}
                            onClick={() => handleDelete(ur.userRoleId)}
                            aria-label="Delete"
                            title='Delete'
                          >
                            <TrashFill size={14} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-5 empty-state">
              <div className="bg-light bg-opacity-10 p-4   d-inline-block mb-3">
                <PersonCheck size={48} className="text-muted opacity-75" />
              </div>
              <h5 className="text-muted mb-2">No role assignments found</h5>
              <p className="text-muted mb-4">Assign roles to users to manage their permissions</p>
              <Link to="/user-roles/new">
                <Button variant="primary" size="lg" className="px-4">
                  <PlusCircle className="me-2" size={16} />
                  Assign Role
                </Button>
              </Link>
            </div>
          )}
        </Card.Body>

        {!loading && userRoles.length > 0 && (
          <Card.Footer className="bg-white border-0 text-muted small d-flex flex-column flex-md-row justify-content-between align-items-center py-3 px-3 px-md-4">
            <div className="mb-2 mb-md-0">
              Showing <strong>{userRoles.length}</strong> {userRoles.length === 1 ? 'assignment' : 'assignments'}
            </div>
            <div className="d-flex align-items-center">
              <InfoCircle className="me-2 text-primary" size={14} />
              <span>{userRoles.length} role assignments loaded</span>
            </div>
          </Card.Footer>
        )}
      </Card>
    </Container>
  );
};

// Helper function for role colors
function getRoleColor(roleId: number): string {
  switch (roleId) {
    case 1: return 'danger';    // Admin
    case 2: return 'warning';   // Manager
    case 3: return 'info';      // Driver
    case 4: return 'secondary'; // Viewer
    default: return 'dark';
  }
}

export default UserRoleList;