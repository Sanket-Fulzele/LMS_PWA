import React, { useEffect, useState } from 'react';
import { Role } from '../../interfaces/Role';
import { Link } from 'react-router-dom';
import { Container, Card, Table, Button, Badge, Spinner, Alert } from 'react-bootstrap';
import {
  ShieldFill,
  PlusCircleFill,
  PencilFill,
  TrashFill,
  InfoCircleFill,
  ExclamationTriangleFill,
  ArrowLeft
} from 'react-bootstrap-icons';
import { APIs } from '../../services/HttpService';
import './RoleList.css';

const RoleList: React.FC = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await APIs.role.getRoles();
        setRoles(response.data);
      } catch (error) {
        console.error("Error fetching roles:", error);
        setError("Failed to load roles. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchRoles();
  }, []);

  return (
    <Container className="py-4 role-list-container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <Button
          size="sm"
          variant="light"
          as={Link as any}
          to="/dashboard"
          className="d-flex align-items-center back-button"
        >
          <ArrowLeft className="me-2" size={18} />
          Back to Dashboard
        </Button>

        <Link to="/roles/new" style={{ textDecoration: 'none' }}>
          <Button size="sm" variant="primary" className="add-role-button d-flex align-items-center justify-content-center">
            <PlusCircleFill className="me-2 d-none d-sm-inline" size={16} title='Add New Role'/>
            <PlusCircleFill className="d-inline d-sm-none" size={16} title='Add New Role'/>
            <span className="d-none d-sm-inline" title='Add New Role'>Add New Role</span>
          </Button>
        </Link>
      </div>

      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white border-0 py-3">
          <div className="d-flex align-items-center">
            <div className="bg-primary bg-opacity-10 p-2 rounded-circle me-3">
              <ShieldFill size={24} className="text-primary" />
            </div>
            <div>
              <h4 className="mb-0">System Roles</h4>
              <p className="text-muted small mb-0">Manage access permissions and privileges</p>
            </div>
          </div>
        </Card.Header>

        <Card.Body className="p-0">
          {error && (
            <Alert variant="danger" className="m-3 border-0">
              <div className="d-flex align-items-center">
                <ExclamationTriangleFill className="me-2 flex-shrink-0" size={20} />
                <div>{error}</div>
              </div>
            </Alert>
          )}

          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-3 text-muted">Loading roles...</p>
            </div>
          ) : roles.length > 0 ? (
            <div className="table-responsive" style={{ maxHeight: "500px", overflowY: "auto" }}>
              <Table hover className="mb-0">
                <thead className='sticky-top bg-white'>
                  <tr className="table-light">
                    <th>Role</th>
                    <th>Type</th>
                    <th className="text-end pe-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {roles.map((role) => (
                    <tr key={role.roleId} className="role-item">
                      <td>
                        <div className="d-flex align-items-center">
                          <Badge bg="primary" className="me-3">
                            <ShieldFill size={14} />
                          </Badge>
                          <div>
                            <div className="fw-medium">{role.roleName}</div>
                            <div className="small text-muted">
                              {role.description || 'No description available'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="text-left">
                        <Badge
                          bg={role.roleName === 'Admin' ? 'success' : 'info'}
                          className="text-capitalize"
                          pill
                        >
                          {role.roleName === 'Admin' ? 'System' : 'Custom'}
                        </Badge>
                      </td>
                      <td className="text-end pe-4">
                        <div className="d-flex justify-content-end sm-justify-content-start gap-2">

                          <Link to={`/roles/edit/${role.roleId}`}>
                            <Button
                              variant="outline-primary"
                              size="sm"
                              className=""
                              title="Edit role"
                            >
                              <PencilFill size={14} />
                            </Button>
                          </Link>
                          {role.roleName !== 'Admin' ? (
                            <Link to={`/roles/delete/${role.roleId}`}>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                className=""
                                title="Delete role"
                              >
                                <TrashFill size={14} />
                              </Button>
                            </Link>
                          ) :
                            <div style={{ width: '32px', }} />

                          }
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-5 empty-state">
              <div className="bg-light bg-opacity-10 p-4 rounded-circle d-inline-block mb-3">
                <ShieldFill size={48} className="text-muted" />
              </div>
              <h5 className="text-muted">No roles found</h5>
              <p className="text-muted mb-4">Get started by creating your first role</p>
              <Link to="/roles/new">
                <Button variant="primary" size="lg" className="px-4">
                  <PlusCircleFill className="me-2" size={16} />
                  Create Role
                </Button>
              </Link>
            </div>
          )}
        </Card.Body>

        {!loading && roles.length > 0 && (
          <Card.Footer className="bg-white border-0 text-muted small d-flex flex-column flex-md-row justify-content-between py-3">
            <div className="mb-2 mb-md-0">
              {/* Showing <strong>{roles.length}</strong> {roles.length === 1 ? 'role' : 'roles'} */}
              <span>Total Records : {roles.length}</span> 

            </div>
            <div className="d-flex align-items-center">
              <InfoCircleFill className="me-2 text-primary" size={14} />
              <span>System roles cannot be deleted</span>
            </div>
          </Card.Footer>
        )}
      </Card>
    </Container>
  );
};

export default RoleList;