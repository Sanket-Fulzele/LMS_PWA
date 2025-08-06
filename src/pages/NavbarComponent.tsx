import React, { useState, useRef, useEffect } from 'react';
import { Navbar, Container, Nav, Button, Badge, Dropdown } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
  BoxArrowRight,
  List,
  X,
  Bell,
  Envelope,
  QuestionCircle,
  PersonCircle
} from 'react-bootstrap-icons';
import './NavbarComponent.css'; // Create this CSS file for custom styles

interface NavbarProps {
  sidebarOpen: boolean;
  mobileSidebarOpen: boolean;
  notificationsCount: number;
  toggleSidebar: () => void;
  toggleMobileSidebar: () => void;
  onLogout?: () => void;
  user?: { username?: string } | null; // safer type
}

const NavbarComponent: React.FC<NavbarProps> = ({
  sidebarOpen,
  mobileSidebarOpen,
  notificationsCount,
  toggleSidebar,
  toggleMobileSidebar,
  onLogout,
  user,
}) => {
  // Refs for dropdowns
  const notificationsRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);
  const helpRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // State for dropdown toggles
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (messagesRef.current && !messagesRef.current.contains(event.target as Node)) {
        setShowMessages(false);
      }
      if (helpRef.current && !helpRef.current.contains(event.target as Node)) {
        setShowHelp(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfile(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <Navbar bg="white" expand="lg" className="app-header shadow-sm" sticky="top">
      <Container fluid className="px-3 px-md-4">
        <div className="d-flex align-items-center">
          {/* Mobile Sidebar Toggle */}
          <Button
            variant="link"
            className="navbar-toggle p-1 me-2 d-lg-none"
            onClick={toggleMobileSidebar}
            aria-label="Toggle sidebar"
          >
            {mobileSidebarOpen ? <X size={22} /> : <List size={22} />}
          </Button>

          {/* Desktop Sidebar Toggle */}
          <Button
            variant="link"
            className="navbar-toggle p-1 me-2 d-none d-lg-block"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <List size={22} /> : <List size={22} />}
          </Button>

          <Navbar.Brand as={Link} to="/dashboard" className="fw-bold fs-4 ms-2">
            <span className="brand-gradient">LogisticsPro</span>
          </Navbar.Brand>
        </div>

        <Navbar.Toggle aria-controls="responsive-navbar" className="border-0">
          <span className="navbar-toggler-icon"></span>
        </Navbar.Toggle>

        <Navbar.Collapse id="responsive-navbar" className="justify-content-end">
          <Nav className="align-items-center">
            {/* Notifications Dropdown */}
            {/* <div ref={notificationsRef} className="nav-item dropdown pt-1">
              <Button
                variant="link"
                className="nav-link position-relative px-2 py-0 "
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <Bell size={20} className="nav-icon" />
                {notificationsCount > 0 && (
                  <Badge
                    pill
                    bg="danger"
                    className="position-absolute top-0 end-0 translate-middle badge-notification"
                    style={{
                      fontSize: '0.65rem',
                      padding: '0.18em 0.4em',
                      minWidth: '18px',
                      height: '18px',
                      lineHeight: '1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      right: '3px',
                      top: '2px'
                    }}
                  >
                    {notificationsCount}
                  </Badge>
                )}
              </Button>

              <Dropdown.Menu show={showNotifications} align="end" className="dropdown-menu-shadow">
                <Dropdown.Header className="dropdown-header">Notifications ({notificationsCount})</Dropdown.Header>
                <Dropdown.Item href="#" className="dropdown-item">
                  <div className="d-flex">
                    <div className="notification-icon bg-primary text-white rounded-circle me-3">
                      <Bell size={16} />
                    </div>
                    <div>
                      <h6 className="mb-0">New shipment assigned</h6>
                      <small className="text-muted">2 minutes ago</small>
                    </div>
                  </div>
                </Dropdown.Item>
                <Dropdown.Item href="#" className="dropdown-item">
                  <div className="d-flex">
                    <div className="notification-icon bg-success text-white rounded-circle me-3">
                      <Bell size={16} />
                    </div>
                    <div>
                      <h6 className="mb-0">Driver updated location</h6>
                      <small className="text-muted">15 minutes ago</small>
                    </div>
                  </div>
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item href="#" className="text-center text-primary">View all notifications</Dropdown.Item>
              </Dropdown.Menu>
            </div> */}

            {/* Messages Dropdown */}
            {/* <div ref={messagesRef} className="nav-item dropdown">
              <Button
                variant="link"
                className="nav-link position-relative p-2"
                onClick={() => setShowMessages(!showMessages)}
              >
                <Envelope size={20} className="nav-icon" />
              </Button>

              <Dropdown.Menu show={showMessages} align="end" className="dropdown-menu-shadow">
                <Dropdown.Header className="dropdown-header">Messages</Dropdown.Header>
                <Dropdown.Item href="#" className="dropdown-item">
                  <div className="d-flex">
                    <div className="message-avatar me-3">
                      <PersonCircle size={24} />
                    </div>
                    <div>
                      <h6 className="mb-0">Message from Dispatch</h6>
                      <small className="text-muted">New delivery request</small>
                    </div>
                  </div>
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item href="#" className="text-center text-primary">View all messages</Dropdown.Item>
              </Dropdown.Menu>
            </div> */}

            {/* Help Dropdown */}
            {/* <div ref={helpRef} className="nav-item dropdown">
              <Button
                variant="link"
                className="nav-link p-2"
                onClick={() => setShowHelp(!showHelp)}
              >
                <QuestionCircle size={20} className="nav-icon" />
              </Button>

              <Dropdown.Menu show={showHelp} align="end" className="dropdown-menu-shadow">
                <Dropdown.Header className="dropdown-header">Help Center</Dropdown.Header>
                <Dropdown.Item href="#" className="dropdown-item">
                  <i className="bi bi-book me-2"></i>User Guide
                </Dropdown.Item>
                <Dropdown.Item href="#" className="dropdown-item">
                  <i className="bi bi-question-circle me-2"></i>FAQs
                </Dropdown.Item>
                <Dropdown.Item href="#" className="dropdown-item">
                  <i className="bi bi-headset me-2"></i>Contact Support
                </Dropdown.Item>
              </Dropdown.Menu>
            </div> */}

            {/* Profile Dropdown */}
            {/* <div ref={profileRef} className="nav-item dropdown ms-lg-2">
              <Button
                variant="link"
                className="nav-link p-0 d-flex align-items-center"
                onClick={() => setShowProfile(!showProfile)}
              >
                <div className="avatar-container me-2">
                  <div className="avatar-placeholder bg-primary text-white">
                    {user?.username?.charAt(0).toUpperCase() ?? 'U'}
                  </div>
                </div>
                <span className="d-none d-lg-inline">{user?.username ?? 'User'}</span>
              </Button>

              <Dropdown.Menu show={showProfile} align="end" className="dropdown-menu-shadow">
                <Dropdown.Header className="dropdown-header">
                  Signed in as <strong>{user?.username ?? 'User'}</strong>
                </Dropdown.Header>
                <Dropdown.Item href="/profile" className="dropdown-item">
                  <i className="bi bi-person me-2"></i>Your Profile
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item
                  href="/login"
                  className="dropdown-item text-danger"
                  onClick={onLogout}
                >
                  <BoxArrowRight className="me-2" /> Logout
                </Dropdown.Item>
              </Dropdown.Menu>
            </div> */}

            {/* Profile for desktop */}
            <div ref={profileRef} className="nav-item dropdown ms-lg-2 d-desktop">
              <Button
                variant="link"
                className="nav-link p-0 d-flex align-items-center"
                onClick={() => setShowProfile(!showProfile)}
              >
                <div className="avatar-container me-2">
                  <div className="avatar-placeholder bg-primary text-white">
                    {user?.username?.charAt(0).toUpperCase() ?? 'U'}
                  </div>
                </div>
                <span className="d-none d-lg-inline">{user?.username ?? 'User'}</span>
              </Button>
              <Dropdown.Menu show={showProfile} align="end" className="dropdown-menu-shadow">
                <Dropdown.Header className="dropdown-header">
                  Signed in as <strong>{user?.username ?? 'User'}</strong>
                </Dropdown.Header>
                <Dropdown.Item href="/profile" className="dropdown-item">
                  <i className="bi bi-person me-2"></i>Your Profile
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item
                  href="/login"
                  className="dropdown-item text-danger"
                  onClick={onLogout}
                >
                  <BoxArrowRight className="me-2" /> Logout
                </Dropdown.Item>
              </Dropdown.Menu>
            </div>

            {/* Profile for mobile */}
            <div className="nav-item ms-lg-2 d-mobile">
              <Link to="/profile" className="nav-link p-0 d-flex align-items-center">
                <div className="avatar-container me-2">
                  <div className="avatar-placeholder bg-primary text-white">
                    {user?.username?.charAt(0).toUpperCase() ?? 'U'}
                  </div>
                </div>
                {/* <span>{user?.username ?? 'User'}</span> */}
              </Link>
              <Button
                variant="link"
                className="nav-link text-danger ms-2"
                onClick={onLogout}
                style={{ fontWeight: 600 }}
              >
                <BoxArrowRight className="me-1" /> Logout
              </Button>
            </div>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavbarComponent;
