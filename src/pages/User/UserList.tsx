import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { User } from '../../interfaces/User';
import { Card, ListGroup, Badge, Button, Container, Row, Col, Tooltip, OverlayTrigger, Spinner, Alert } from 'react-bootstrap';
import {
  Envelope,
  Telephone,
  PersonPlus,
  PersonCircle,
  PencilSquare,
  Eye,
  ShieldLock,
  Building,
  Filter,
  Search,
  Download,
  Printer,
  ArrowClockwise
} from 'react-bootstrap-icons';
import { APIs } from '../../services/HttpService';
import './UserList.css';

const UserList: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState(''); // 🔹 new state

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const usersData = await APIs.users.getAll();
        setUsers(usersData);
      } catch (err) {
        console.error("Failed to fetch users", err);
        setError("Failed to load users. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const refreshUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const usersData = await APIs.users.getAll();
      setUsers(usersData);
    } catch (err) {
      console.error("Failed to refresh users", err);
      setError("Failed to refresh users. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Filter users based on search term
  const filteredUsers = useMemo(() => {
    if (!searchTerm.trim()) return users;
    return users.filter(user =>
      user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, users]);

  if (loading) {
    return (
      <Container className="user-management-container py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3 text-muted">Loading users...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="user-management-container py-4">
        <Alert variant="danger" className="shadow-sm">
          <Alert.Heading>Error loading users</Alert.Heading>
          <p>{error}</p>
          <Button variant="outline-danger" onClick={refreshUsers}>
            Retry
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="user-management-container">
      <Row className="justify-content-center">
        <Col xl={10} lg={12} md={12}>
          <Card className="shadow-sm border-0 rounded-lg overflow-hidden">
            <Card.Header className="bg-white border-bottom py-3">
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center">
                <div className="d-flex align-items-center mb-3 mb-md-0">
                  <Building size={28} className="text-primary me-3" />
                  <div>
                    <h4 className="mb-0 fw-bold text-dark">User Management</h4>
                    <small className="text-muted">Manage system users and permissions</small>
                  </div>
                </div>

                <div className="d-flex flex-wrap gap-2">
                  {/* 🔹 Controlled search input */}
                  <div className="input-group input-group-sm" style={{ maxWidth: '250px' }}>
                    <span className="input-group-text bg-white border-end-0">
                      <Search size={14} />
                    </span>
                    <input
                      type="text"
                      className="form-control border-start-0"
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  <OverlayTrigger
                    placement="bottom"
                    overlay={<Tooltip id="filter-tooltip">Filter Options</Tooltip>}
                  >
                    <Button variant="outline-secondary" size="sm" className="d-flex align-items-center">
                      <Filter size={16} className="me-1" />
                      <span className="d-none d-md-inline">Filter</span>
                    </Button>
                  </OverlayTrigger>

                  <OverlayTrigger
                    placement="bottom"
                    overlay={<Tooltip id="refresh-tooltip">Refresh List</Tooltip>}
                  >
                    <Button 
                      variant="outline-secondary" 
                      size="sm" 
                      className="d-flex align-items-center"
                      onClick={refreshUsers}
                      disabled={loading}
                    >
                      <ArrowClockwise size={16} />
                    </Button>
                  </OverlayTrigger>

                  <Link
                    to="/users/new"
                    className="btn btn-primary btn-sm rounded-pill px-3 fw-medium d-none d-md-flex align-items-center"
                  >
                    <PersonPlus className="me-1" size={16} />
                    Add User
                  </Link>
                </div>
              </div>
            </Card.Header>

            <Card.Body className="p-0">
              <div className="px-4 py-3 bg-light border-bottom d-flex flex-column flex-md-row justify-content-between align-items-center">
                <div className="text-muted small mb-2 mb-md-0">
                  Showing <span className="fw-semibold text-dark">{filteredUsers.length}</span> users
                  <span className="mx-2">•</span>
                  <span className="text-success fw-semibold">{filteredUsers.filter(u => u.isActive).length} active</span>
                  <span className="mx-2">•</span>
                  <span className="text-danger fw-semibold">{filteredUsers.filter(u => !u.isActive).length} inactive</span>
                </div>
              </div>

              {filteredUsers.length === 0 ? (
                <div className="text-center py-5">
                  <p className="text-muted">No users match your search</p>
                </div>
              ) : (
                <ListGroup variant="flush" className="user-list" style={{ maxHeight: '500px', overflowY: 'auto' }}>
                  {filteredUsers.map(user => (
                    <ListGroup.Item key={user.userId} className="py-3 px-4 border-bottom user-list-item">
                      {/* ... same code as before for rendering each user ... */}
                      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start">
                        <div className="d-flex align-items-start flex-grow-1 mb-3 mb-md-0">
                          <div className="position-relative me-3">
                            <div className={`status-indicator ${user.isActive ? 'bg-success' : 'bg-secondary'}`}></div>
                            <div className={`avatar ${user.isActive ? 'avatar-active' : 'avatar-inactive'} ${user.roles?.includes(1) ? 'avatar-admin' : ''}`}>
                              {user.roles?.includes(1) ? (
                                <ShieldLock size={24} />
                              ) : (
                                <PersonCircle size={24} />
                              )}
                            </div>
                          </div>
                          <div className="flex-grow-1">
                            <h5 className="mb-0 me-2 fw-semibold text-dark">{user.username}</h5>
                            <div className="d-flex flex-wrap gap-2 gap-md-4">
                              <div className="text-muted small d-flex align-items-center">
                                <Envelope className="me-2 flex-shrink-0" size={14} />
                                {user.email}
                              </div>
                              <div className="text-muted small d-flex align-items-center">
                                <Telephone className="me-2 flex-shrink-0" size={14} />
                                {user.phone}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex justify-content-center align-items-center gap-2">
                          <Link to={`/users/view/${user.userId}`} className="btn btn-sm btn-outline-primary rounded-pill px-3">
                            <Eye className="me-1" size={14} /> View
                          </Link>
                          <Link to={`/users/edit/${user.userId}`} className="btn btn-sm btn-outline-primary rounded-pill px-3">
                            <PencilSquare className="me-1" size={14} /> Edit
                          </Link>
                        </div>
                      </div>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default UserList;
