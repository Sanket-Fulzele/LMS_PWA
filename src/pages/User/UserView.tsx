import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User } from '../../interfaces/User';
import { Card, Container, Button, Badge, ListGroup, Alert, Row, Col, ProgressBar, Tooltip, OverlayTrigger, Spinner } from 'react-bootstrap';
import { 
  ArrowLeft, 
  PersonFill, 
  EnvelopeFill, 
  TelephoneFill, 
  ShieldFill, 
  ClockFill, 
  InfoCircleFill,
  PencilSquare,
  Activity,
  KeyFill,
  CalendarCheck,
  PersonCheck,
  PersonX
} from 'react-bootstrap-icons';
import { APIs } from '../../services/HttpService';
import './UserView.css';

const roleDescriptions: Record<number, string> = {
  1: 'Full system access including user management and system configuration',
  2: 'Can manage team members and content, but cannot modify system settings',
  3: 'Can perform daily operations and update task statuses',
  4: 'Can assign and manage tasks, view all operations'
};

/**
 * UserView Component - Displays detailed information about a user
 * 
 * Features:
 * - Complete user profile view from API
 * - Activity metrics
 * - Role permissions with descriptions
 * - Status information
 * - Responsive layout
 */
const UserView: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const userData = await APIs.users.getById(Number(userId));
        setUser(userData);
      } catch (err) {
        console.error("Failed to fetch user", err);
        setError("Failed to load user data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [userId]);

  if (loading) {
    return (
      <Container className="user-view-container py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3 text-muted">Loading user data...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="user-view-container py-4">
        <Alert variant="danger" className="shadow-sm border-0">
          <div className="d-flex align-items-center">
            <PersonX className="me-2" size={20} />
            <span>{error}</span>
          </div>
          <Button variant="outline-danger" className="mt-3" onClick={() => window.location.reload()}>
            Retry
          </Button>
        </Alert>
      </Container>
    );
  }

  if (!user) {
    return (
      <Container className="user-view-container py-4">
        <Alert variant="danger" className="shadow-sm border-0">
          <div className="d-flex align-items-center">
            <PersonX className="me-2" size={20} />
            <span>User not found</span>
          </div>
          <Button 
            variant="outline-primary" 
            className="mt-3" 
            onClick={() => navigate('/users')}
          >
            Back to Users List
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="user-view-container py-4">
      {/* Back Button */}
      <Button
        variant="link"
        className="text-muted mb-3 px-0 back-button d-flex align-items-center"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft className="me-2" size={20} />
        <span>Back to Users</span>
      </Button>

      {/* Main Card */}
      <Card className="shadow-sm border-0 rounded-lg overflow-hidden">
        {/* Card Header */}
        <Card.Header className="bg-white border-bottom py-3 px-4">
          <div className="d-flex align-items-center">
            <div className="user-avatar me-3">
              <PersonFill size={32} className="text-primary" />
            </div>
            <div>
              <h4 className="mb-1 fw-bold text-dark">{user.username}'s Profile</h4>
              <p className="mb-0 text-muted small">
                User ID: {user.userId} • {user.isActive ? (
                  <span className="text-success">Active account</span>
                ) : (
                  <span className="text-secondary">Inactive account</span>
                )}
              </p>
            </div>
          </div>
        </Card.Header>

        <Card.Body className="p-4">
          <Row>
            {/* Left Column - Profile Info */}
            <Col lg={4} md={12} className="mb-4 mb-lg-0">
              {/* Profile Card */}
              <Card className="border-0 shadow-sm h-100">
                <Card.Body className="text-center">
                  {/* Avatar with Status */}
                  <div className="position-relative d-inline-block mb-3">
                    <div className={`status-indicator ${user.isActive ? 'bg-success' : 'bg-secondary'}`}></div>
                    <div className="avatar">
                      <PersonFill size={48} className="text-primary" />
                    </div>
                  </div>

                  <h4 className="mb-2">{user.username}</h4>
                  <Badge 
                    bg={user.isActive ? 'success' : 'secondary'} 
                    className="mb-3 fs-6 py-2 px-3"
                    pill
                  >
                    {user.isActive ? 'ACTIVE' : 'INACTIVE'}
                  </Badge>

                  {/* Contact Info */}
                  <ListGroup variant="flush" className="text-start mb-4">
                    <ListGroup.Item className="d-flex align-items-center border-0 px-0 py-2">
                      <EnvelopeFill className="me-3 text-muted flex-shrink-0" size={18} />
                      <div className="w-100">
                        <small className="text-muted d-block">Email</small>
                        <div className="text-truncate">{user.email}</div>
                      </div>
                    </ListGroup.Item>
                    <ListGroup.Item className="d-flex align-items-center border-0 px-0 py-2">
                      <TelephoneFill className="me-3 text-muted flex-shrink-0" size={18} />
                      <div>
                        <small className="text-muted d-block">Phone</small>
                        <div>{user.phone || 'Not provided'}</div>
                      </div>
                    </ListGroup.Item>
                  </ListGroup>

                  {/* Activity Stats */}
                  <div className="activity-stats p-3 rounded bg-light mb-3">
                    <h6 className="d-flex align-items-center mb-3">
                      <Activity className="me-2 text-primary" />
                      <span>Activity</span>
                    </h6>
                    <div className="mb-2">
                      <small className="text-muted d-block mb-1">Account Status</small>
                      <div>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </div>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>

            {/* Right Column - Details */}
            <Col lg={8} md={12}>
              {/* Roles Card */}
              {/* <Card className="border-0 shadow-sm mb-4">
                <Card.Header className="bg-white border-bottom py-3">
                  <h5 className="mb-0 d-flex align-items-center">
                    <ShieldFill className="me-2 text-primary" />
                    <span>Roles & Permissions</span>
                  </h5>
                </Card.Header>
                <Card.Body>
                  <div className="d-flex flex-wrap gap-2 mb-3">
                    {user.roles?.map(roleId => (
                      <OverlayTrigger
                        key={roleId}
                        placement="top"
                        overlay={
                          <Tooltip id={`tooltip-${roleId}`}>
                            {roleDescriptions[roleId] || 'No description available'}
                          </Tooltip>
                        }
                      >
                        <Badge
                          bg={
                            roleId === 1 ? 'danger' :
                            roleId === 2 ? 'primary' :
                            'success'
                          }
                          className="fs-6 py-2 px-3 d-flex align-items-center"
                          pill
                        >
                          {roleId === 1 && <KeyFill className="me-1" size={14} />}
                          {roleId === 1 ? 'Admin' : 
                           roleId === 2 ? 'Manager' : 
                           roleId === 3 ? 'Operator' : 
                           `Role ${roleId}`}
                        </Badge>
                      </OverlayTrigger>
                    ))}
                  </div>
                  <p className="text-muted mb-0">
                    This user has {user.roles?.length || 0} role{user.roles?.length !== 1 ? 's' : ''} assigned with
                    corresponding system permissions.
                  </p>
                </Card.Body>
              </Card> */}

              {/* Account Details Card */}
              <Card className="border-0 shadow-sm mb-4">
                <Card.Header className="bg-white border-bottom py-3">
                  <h5 className="mb-0 d-flex align-items-center">
                    <InfoCircleFill className="me-2 text-primary" />
                    <span>Account Details</span>
                  </h5>
                </Card.Header>
                <Card.Body>
                  <ListGroup variant="flush">
                    <ListGroup.Item className="d-flex justify-content-between align-items-center border-0 px-0 py-2">
                      <span className="text-muted">User ID</span>
                      <span className="fw-medium">{user.userId}</span>
                    </ListGroup.Item>
                    <ListGroup.Item className="d-flex justify-content-between align-items-center border-0 px-0 py-2">
                      <span className="text-muted">Account Status</span>
                      <Badge bg={user.isActive ? 'success' : 'secondary'} pill>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </ListGroup.Item>
                  </ListGroup>
                </Card.Body>
              </Card>

              {/* Security Card */}
              <Card className="border-0 shadow-sm">
                <Card.Header className="bg-white border-bottom py-3">
                  <h5 className="mb-0 d-flex align-items-center">
                    <KeyFill className="me-2 text-primary" />
                    <span>Security</span>
                  </h5>
                </Card.Header>
                <Card.Body>
                  <ListGroup variant="flush">
                    <ListGroup.Item className="d-flex justify-content-between align-items-center border-0 px-0 py-2">
                      <span className="text-muted">Password</span>
                      <span className="fw-medium">••••••••</span>
                    </ListGroup.Item>
                    <ListGroup.Item className="d-flex justify-content-between align-items-center border-0 px-0 py-2">
                      <span className="text-muted">Two-Factor Authentication</span>
                      <Badge bg="secondary" pill>
                        Not Enabled
                      </Badge>
                    </ListGroup.Item>
                  </ListGroup>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Action Buttons */}
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mt-4 pt-3 border-top">
            <div className="mb-3 mb-md-0">
              <Button
                variant="outline-secondary"
                className="me-2"
                onClick={() => navigate(-1)}
              >
                Back to List
              </Button>
              <Button
                variant="outline-primary"
                onClick={() => navigate(`/users/reset-password/${user.userId}`)}
              >
                Reset Password
              </Button>
            </div>
            <Button
              variant="primary"
              onClick={() => navigate(`/users/edit/${user.userId}`)}
              className="px-4"
            >
              <PencilSquare className="me-2" size={16} />
              Edit Profile
            </Button>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default UserView;