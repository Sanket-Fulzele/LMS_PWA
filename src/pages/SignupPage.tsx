import React, { useState } from 'react';
import { Form, Button, Container, Card, Spinner, Row, Col } from "react-bootstrap";
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { FiUserPlus, FiUser, FiLock, FiEye, FiEyeOff, FiUsers, FiMail, FiPhone } from 'react-icons/fi';
import './SignUpPage.css';
import { Link } from 'react-router-dom';
import { APIs } from '../services/HttpService';

const SignupPage = () => {
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        role: '2', // default Driver
        username: '',
        password: '',
        email: '',
        phone: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setForm(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const payload = {
            username: form.username,
            passwordHash: form.password,
            email: form.email,
            phone: form.phone,
            isActive: true,
            roleId: Number(form.role),
            roles: [Number(form.role)],
            primaryAddressId: 0,
            billingAddressId: 0,
            pickUpAddressId: 0,
            deliverAddressId: 0,
            licenseNumber: null,
            vehicleNumber: null,
            gstin: null
        };

        try {
            const newUserId: number = await APIs.users.add(payload);

            if (newUserId > 0) {
                toast.success("Signup successful! Please login.");
                navigate('/login');
            } else {
                setError("Signup failed. Please try again.");
                toast.error("Signup failed. Please try again.");
            }
        } catch (err: any) {
            setError(err?.response?.data?.message || "Signup failed. Please try again.");
            toast.error("Signup failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="signup-page" style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
            <Container className="d-flex justify-content-center align-items-center min-vh-100">
                <Card className="signup-card shadow-lg" style={{ borderRadius: '15px', overflow: 'hidden', border: 'none', width: '100%', maxWidth: '800px' }}>
                    <Card.Body className="p-4 p-md-5">
                        <div className="text-center mb-4">
                            <div className="signup-icon-container mb-3" style={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                width: '70px',
                                height: '70px',
                                borderRadius: '50%',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <FiUserPlus className="signup-icon" style={{ color: 'white', fontSize: '30px' }} />
                            </div>
                            <h2 className="fw-bold mb-2" style={{ color: '#2d3748' }}>Create Your Account</h2>
                            <p className="text-muted">Join us today and start your journey</p>
                        </div>

                        {error && (
                            <div className="mb-3">
                                <div className="alert alert-danger text-center py-2 mb-0">{error}</div>
                            </div>
                        )}

                        <Form onSubmit={handleSubmit}>
                            <Row>
                                <Col md={6}>
                                    {/* Role */}
                                    <Form.Group controlId="role" className="mb-3">
                                        <Form.Label className="d-flex align-items-center text-muted">
                                            <FiUsers className="me-2" /> Role
                                        </Form.Label>
                                        <Form.Select
                                            size="lg"
                                            name="role"
                                            value={form.role}
                                            onChange={handleChange}
                                            className="custom-input"
                                            required
                                            style={{
                                                borderRadius: '8px',
                                                border: '1px solid #e2e8f0',
                                                padding: '10px 15px',
                                                boxShadow: 'none'
                                            }}
                                        >
                                            <option value="2">Driver</option>
                                            <option value="3">Supplier</option>
                                        </Form.Select>
                                    </Form.Group>

                                    {/* Username */}
                                    <Form.Group controlId="username" className="mb-3">
                                        <Form.Label className="d-flex align-items-center text-muted">
                                            <FiUser className="me-2" /> Username
                                        </Form.Label>
                                        <Form.Control
                                            size="lg"
                                            type="text"
                                            name="username"
                                            value={form.username}
                                            onChange={handleChange}
                                            placeholder="Enter username"
                                            required
                                            className="custom-input"
                                            style={{
                                                borderRadius: '8px',
                                                border: '1px solid #e2e8f0',
                                                padding: '10px 15px',
                                                boxShadow: 'none'
                                            }}
                                        />
                                    </Form.Group>
                                </Col>

                                <Col md={6}>
                                    {/* Email */}
                                    <Form.Group controlId="email" className="mb-3">
                                        <Form.Label className="d-flex align-items-center text-muted">
                                            <FiMail className="me-2" /> Email
                                        </Form.Label>
                                        <Form.Control
                                            size="lg"
                                            type="email"
                                            name="email"
                                            value={form.email}
                                            onChange={handleChange}
                                            placeholder="Enter email"
                                            required
                                            className="custom-input"
                                            style={{
                                                borderRadius: '8px',
                                                border: '1px solid #e2e8f0',
                                                padding: '10px 15px',
                                                boxShadow: 'none'
                                            }}
                                        />
                                    </Form.Group>

                                    {/* Phone */}
                                    <Form.Group controlId="phone" className="mb-3">
                                        <Form.Label className="d-flex align-items-center text-muted">
                                            <FiPhone className="me-2" /> Phone
                                        </Form.Label>
                                        <Form.Control
                                            size="lg"
                                            type="text"
                                            name="phone"
                                            value={form.phone}
                                            onChange={handleChange}
                                            placeholder="Enter phone number"
                                            required
                                            className="custom-input"
                                            style={{
                                                borderRadius: '8px',
                                                border: '1px solid #e2e8f0',
                                                padding: '10px 15px',
                                                boxShadow: 'none'
                                            }}
                                        />
                                    </Form.Group>
                                </Col>
                            </Row>

                            {/* Password */}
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
                                        name="password"
                                        value={form.password}
                                        onChange={handleChange}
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
                                className="w-100 signup-button"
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
                                        <FiUserPlus className="me-2" /> Sign Up
                                    </span>
                                )}
                            </Button>
                            <div className="text-center mt-3" style={{ color: '#718096' }}>
                                <span>Already have an account? </span>
                                <Link to="/login" style={{ color: '#667eea', fontWeight: '600' }}>Login</Link>
                            </div>
                        </Form>
                    </Card.Body>
                </Card>
            </Container>
        </div>
    );
};

export default SignupPage;