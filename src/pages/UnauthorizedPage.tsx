import React from 'react';
import { 
  Container, 
  Card, 
  Button, 
  Row, 
  Col 
} from 'react-bootstrap';
import { 
  ShieldLock, 
  HouseDoor, 
  Envelope, 
  ArrowLeft 
} from 'react-bootstrap-icons';
import { useNavigate } from 'react-router-dom';

const UnauthorizedPage = () => {
  const navigate = useNavigate();

  return (
    <Container className="d-flex flex-column justify-content-center align-items-center min-vh-100">
      <Card className="shadow-lg border-0" style={{ maxWidth: '600px', width: '100%' }}>
        <Card.Body className="p-5 text-center">
          <div className="mb-4">
            <ShieldLock size={64} className="text-danger" />
          </div>
          
          <h1 className="mb-3 fw-bold">401 - Unauthorized Access</h1>
          
          <p className="lead mb-4">
            You don't have permission to view this page. Please contact your administrator 
            or sign in with an account that has proper access.
          </p>
          
          <div className="d-flex flex-column flex-md-row justify-content-center gap-3 mt-4">
            
            
            <Button 
              variant="outline-primary" 
              onClick={() => navigate('/login')}
              className="d-flex align-items-center justify-content-center gap-2"
            >
              <HouseDoor size={18} />
              Login
            </Button>
            
            <Button 
              variant="outline-secondary" 
              onClick={() => window.location.href = 'mailto:support@yourcompany.com'}
              className="d-flex align-items-center justify-content-center gap-2"
            >
              <Envelope size={18} />
              Contact Support
            </Button>
          </div>
        </Card.Body>
      </Card>
      
      <Row className="mt-4 text-center">
        <Col>
          <p className="text-muted">
            Need help? <a href="/help" className="text-decoration-none">Visit our help center</a>
          </p>
        </Col>
      </Row>
    </Container>
  );
};

export default UnauthorizedPage;