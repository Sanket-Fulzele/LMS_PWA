import React, { useContext, useEffect, useState } from 'react';
import { Form, Button, Container, Card, Spinner } from "react-bootstrap";
import { toast } from 'react-toastify';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FiLogIn, FiUser, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import './LoginPage.css';
import { Link } from 'react-router-dom';

const LoginPage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const auth = useContext(AuthContext);
  const location = useLocation();

  const navigate = useNavigate();
  const from = (location.state as any)?.from?.pathname || "/";

  useEffect(() => {
    document.title = "Login | Logistics Management System";
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (auth) {
        const loginResponse = await auth.login(username, password, from);
        if (loginResponse) {
          toast.success("Login successful! Redirecting...");
          navigate(from, { replace: true });
        }
      } else {
        toast.error("Application error. Please refresh the page!");
      }
    } catch (err: any) {
      setError(err.message || "Invalid credentials. Please try again.");
      toast.error("Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page" style={{ 
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      minHeight: '100vh'
    }}>
      <Container className="d-flex justify-content-center align-items-center min-vh-100">
        <Card className="login-card shadow-lg" style={{
          borderRadius: '15px',
          border: 'none',
          width: '100%',
          maxWidth: '450px',
          overflow: 'hidden'
        }}>
          <Card.Body className="p-4 p-md-5">
            <div className="text-center mb-4">
              <div className="login-icon-container mb-3" style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                width: '70px',
                height: '70px',
                borderRadius: '50%',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto'
              }}>
                <FiLogIn className="login-icon" style={{ color: 'white', fontSize: '30px' }} />
              </div>
              <h2 className="fw-bold mb-2" style={{ color: '#2d3748' }}>Welcome Back</h2>
              <p className="text-muted">Sign in to continue to your account</p>
            </div>

            {error && (
              <div className="mb-3">
                <div className="alert alert-danger text-center py-2 mb-0">{error}</div>
              </div>
            )}

            <Form onSubmit={handleSubmit}>
              {/* Username Field */}
              <Form.Group controlId="username" className="mb-3">
                <Form.Label className="d-flex align-items-center text-muted">
                  <FiUser className="me-2" /> Username
                </Form.Label>
                <Form.Control
                  size="lg"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  required
                  style={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    padding: '10px 15px',
                    boxShadow: 'none'
                  }}
                />
              </Form.Group>

              {/* Password Field */}
              <Form.Group controlId="password" className="mb-4">
                <Form.Label className="d-flex align-items-center text-muted">
                  <FiLock className="me-2" /> Password
                </Form.Label>
                <div className="d-flex align-items-center" style={{ 
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  padding: '0',
                  overflow: 'hidden'
                }}>
                  <Form.Control
                    size="lg"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                    style={{ 
                      border: 'none',
                      padding: '10px 15px',
                      boxShadow: 'none',
                      flex: '1'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ 
                      background: 'transparent',
                      border: 'none',
                      padding: '0 15px',
                      color: '#718096',
                      cursor: 'pointer'
                    }}
                  >
                    {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                  </button>
                </div>
              </Form.Group>

              <Button
                variant="primary"
                type="submit"
                className="w-100 login-button"
                disabled={loading}
                style={{ 
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: 'none',
                  padding: '12px',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: '600',
                  marginTop: '10px'
                }}
              >
                {loading ? (
                  <Spinner animation="border" size="sm" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </Spinner>
                ) : (
                  <span className="d-flex align-items-center justify-content-center">
                    <FiLogIn className="me-2" /> Login
                  </span>
                )}
              </Button>
              
              <div className="text-center mt-3" style={{ color: '#718096' }}>
                <span>Don't have an account? </span>
                <Link to="/signup" style={{ color: '#667eea', fontWeight: '600' }}>Sign up</Link>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

export default LoginPage;