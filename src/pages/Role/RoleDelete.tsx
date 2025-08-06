import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Role } from '../../interfaces/Role';
import { Button, Card, Container, Alert, Modal, Spinner } from 'react-bootstrap';
import { ShieldFill, ArrowLeft, ExclamationTriangleFill, TrashFill } from 'react-bootstrap-icons';
import { APIs } from '../../services/HttpService';

const RoleDelete: React.FC = () => {
    const { roleId } = useParams<{ roleId: string }>();
    const navigate = useNavigate();

    const [role, setRole] = useState<Role | null>(null);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    // Fetch role by ID
    useEffect(() => {
        const fetchRole = async () => {
            try {
                if (roleId) {
                    const response = await APIs.role.getRoleById(Number(roleId));
                    setRole(response.data);
                }
            } catch (error) {
                console.error("Error fetching role:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchRole();
    }, [roleId]);

    const handleDelete = async () => {
        if (!role) return;

        try {
            setDeleting(true);
            await APIs.role.deleteRole(role.roleId);
            setShowConfirm(false);
            setShowSuccess(true);
            setTimeout(() => navigate('/roles'), 1500);
        } catch (error) {
            console.error("Error deleting role:", error);
            setShowConfirm(false);
        } finally {
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3">Loading role details...</p>
            </Container>
        );
    }

    if (!role) {
        return (
            <Container className="py-5 text-center">
                <Alert variant="danger">Role not found.</Alert>
                <Button variant="secondary" onClick={() => navigate('/roles')}>
                    Back to Role List
                </Button>
            </Container>
        );
    }

    if (role.roleId === 1) {
        return (
            <Container className="py-4">
                <Alert variant="danger" className="shadow-sm">
                    <Alert.Heading className="d-flex align-items-center">
                        <ExclamationTriangleFill className="me-2" />
                        System Role Protection
                    </Alert.Heading>
                    <p>
                        The Admin role is a protected system role and cannot be deleted.
                        This role is required for system administration and maintenance.
                    </p>
                    <Button variant="outline-danger" onClick={() => navigate('/roles')}>
                        Return to Role List
                    </Button>
                </Alert>
            </Container>
        );
    }

    return (
        <Container className="py-4">
            {showSuccess && (
                <Alert
                    variant="success"
                    onClose={() => setShowSuccess(false)}
                    dismissible
                    className="position-fixed top-0 end-0 m-3 shadow"
                >
                    Role "{role.roleName}" has been successfully deleted.
                </Alert>
            )}

            <Card className="shadow-lg border-1 rounded-lg overflow-hidden">
                <Card.Header className="bg-white border-bottom py-3 px-4">
                    <div className="d-flex align-items-center">
                        <Button
                            variant="link"
                            className="text-secondary me-3 p-0"
                            onClick={() => navigate(-1)}
                            aria-label="Go back"
                        >
                            <ArrowLeft size={24} />
                        </Button>
                        <div>
                            <h4 className="mb-0 d-flex align-items-center">
                                <ExclamationTriangleFill className="me-3 text-danger" size={28} />
                                Delete Role: {role.roleName}
                            </h4>
                            <p className="mb-0 small text-muted">
                                Role ID: #{role.roleId}
                            </p>
                        </div>
                    </div>
                </Card.Header>

                <Card.Body className="p-4">
                    <div className="alert alert-danger">
                        <div className="d-flex align-items-center mb-3">
                            <ExclamationTriangleFill size={24} className="text-danger me-3" />
                            <h5 className="mb-0">Warning: This action cannot be undone</h5>
                        </div>
                        <p>
                            Deleting this role will permanently remove it from the system. 
                            Any users assigned to this role will lose these permissions immediately.
                        </p>
                        <ul>
                            <li>Role name: <strong>{role.roleName}</strong></li>
                            <li>Role description: <strong>{role.description}</strong></li>
                        </ul>
                    </div>

                    <div className="d-flex justify-content-between border-top pt-4">
                        <Button
                            variant="outline-secondary"
                            onClick={() => navigate(-1)}
                            className="px-4"
                            disabled={deleting}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="danger"
                            onClick={() => setShowConfirm(true)}
                            className="px-4 d-flex align-items-center"
                            disabled={deleting}
                        >
                            <TrashFill className="me-2" />
                            {deleting ? "Deleting..." : "Delete Role"}
                        </Button>
                    </div>
                </Card.Body>
            </Card>

            {/* Confirmation Modal */}
            <Modal show={showConfirm} onHide={() => setShowConfirm(false)} centered>
                <Modal.Header closeButton className="border-0">
                    <Modal.Title className="d-flex align-items-center">
                        <ExclamationTriangleFill className="me-2 text-danger" />
                        Confirm Deletion
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p>
                        Are you sure you want to permanently delete the <strong>{role.roleName}</strong> role?
                    </p>
                    <p className="text-muted">This action cannot be undone.</p>
                </Modal.Body>
                <Modal.Footer className="border-0">
                    <Button variant="outline-secondary" onClick={() => setShowConfirm(false)}>
                        Cancel
                    </Button>
                    <Button variant="danger" onClick={handleDelete}>
                        {deleting ? "Deleting..." : "Confirm Delete"}
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default RoleDelete;
