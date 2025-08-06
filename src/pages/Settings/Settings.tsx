import React, { useState } from 'react';
import {
  Card,
  Form,
  Button,
  Row,
  Col,
  ToggleButton,
  ButtonGroup,
} from 'react-bootstrap';
import {
  Gear,
  Lock,
  Bell,
  Palette,
  Save,
  ShieldLock,
} from 'react-bootstrap-icons';

const Settings: React.FC = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);

  const handleSave = () => {
    // Placeholder for save logic
    alert('Settings saved!');
  };

  return (
    <div className="container mt-4">
      <h4 className="mb-4">
        <Gear className="me-2" />
        Settings
      </h4>

      {/* General Settings */}
      <Card className="mb-4 shadow-sm">
        <Card.Header className="bg-light fw-semibold">
          <Gear className="me-2" />
          General Settings
        </Card.Header>
        <Card.Body>
          <Form.Group as={Row} className="mb-3">
            <Form.Label column sm={3}>
              Display Name
            </Form.Label>
            <Col sm={9}>
              <Form.Control type="text" defaultValue="Admin User" />
            </Col>
          </Form.Group>
          <Form.Group as={Row}>
            <Form.Label column sm={3}>
              Email
            </Form.Label>
            <Col sm={9}>
              <Form.Control type="email" defaultValue="admin@example.com" />
            </Col>
          </Form.Group>
        </Card.Body>
      </Card>

      {/* Security Settings */}
      <Card className="mb-4 shadow-sm">
        <Card.Header className="bg-light fw-semibold">
          <Lock className="me-2" />
          Security Settings
        </Card.Header>
        <Card.Body>
          <Form.Group as={Row} className="mb-3">
            <Form.Label column sm={6}>
              Two-Factor Authentication
            </Form.Label>
            <Col sm={6}>
              <Form.Check
                type="switch"
                checked={twoFactorAuth}
                onChange={() => setTwoFactorAuth(!twoFactorAuth)}
              />
            </Col>
          </Form.Group>
          <Button variant="outline-danger" className="mt-2">
            <ShieldLock className="me-2" />
            Change Password
          </Button>
        </Card.Body>
      </Card>

      {/* Notification Settings */}
      <Card className="mb-4 shadow-sm">
        <Card.Header className="bg-light fw-semibold">
          <Bell className="me-2" />
          Notification Preferences
        </Card.Header>
        <Card.Body>
          <Form.Group as={Row}>
            <Form.Label column sm={6}>
              Email Notifications
            </Form.Label>
            <Col sm={6}>
              <Form.Check
                type="switch"
                checked={emailNotifications}
                onChange={() => setEmailNotifications(!emailNotifications)}
              />
            </Col>
          </Form.Group>
        </Card.Body>
      </Card>

      {/* Appearance Settings */}
      <Card className="mb-4 shadow-sm">
        <Card.Header className="bg-light fw-semibold">
          <Palette className="me-2" />
          Appearance
        </Card.Header>
        <Card.Body>
          <Form.Group as={Row}>
            <Form.Label column sm={6}>
              Dark Mode
            </Form.Label>
            <Col sm={6}>
              <Form.Check
                type="switch"
                checked={darkMode}
                onChange={() => setDarkMode(!darkMode)}
              />
            </Col>
          </Form.Group>
        </Card.Body>
      </Card>

      <div className="text-end">
        <Button variant="primary" onClick={handleSave}>
          <Save className="me-2" />
          Save Settings
        </Button>
      </div>
    </div>
  );
};

export default Settings;
