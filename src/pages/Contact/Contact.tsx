import React, { useState } from 'react';
import {
  Card, Button, Table, Modal, Form, Badge, Container,
  FloatingLabel, Alert, OverlayTrigger, Tooltip, Spinner,
  InputGroup
} from 'react-bootstrap';
import {
  PersonFill, EnvelopeFill, TelephoneFill,
  PencilFill, TrashFill, PlusCircleFill,
  CheckCircleFill, XCircleFill, InfoCircleFill,
  Search, Funnel, ArrowRepeat
} from 'react-bootstrap-icons';

interface Contact {
  id: number;
  name: string;
  email: string;
  phone: string;
}

const ContactComponent: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([
    { id: 1, name: "John Doe", email: "john@example.com", phone: "9876543210" },
    { id: 2, name: "Jane Smith", email: "jane@example.com", phone: "8765432109" },
    { id: 3, name: "Robert Johnson", email: "robert@example.com", phone: "7654321098" },
    { id: 4, name: "Emily Davis", email: "emily@example.com", phone: "6543210987" }
  ]);

  const [showModal, setShowModal] = useState(false);
  const [currentContact, setCurrentContact] = useState<Contact | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);

  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.phone.includes(searchTerm)
  );

  const handleEdit = (contact: Contact) => {
    setCurrentContact(contact);
    setIsEditing(true);
    setShowModal(true);
  };

  const handleAddNew = () => {
    setCurrentContact({
      id: Date.now(),
      name: "",
      email: "",
      phone: ""
    });
    setIsEditing(false);
    setShowModal(true);
  };

  const handleDelete = (id: number) => {
    setContacts(contacts.filter(contact => contact.id !== id));
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 3000);
  };

  const handleSave = () => {
    if (!currentContact) return;

    setIsLoading(true);

    // Simulate API call
    setTimeout(() => {
      if (isEditing) {
        setContacts(contacts.map(contact =>
          contact.id === currentContact.id ? currentContact : contact
        ));
      } else {
        setContacts([...contacts, currentContact]);
      }
      setIsLoading(false);
      setShowModal(false);
    }, 1000);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!currentContact) return;

    const { name, value } = e.target;
    setCurrentContact({
      ...currentContact,
      [name]: value
    });
  };

  const formatPhoneNumber = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    return match ? `(${match[1]}) ${match[2]}-${match[3]}` : phone;
  };

  const handlePhoneInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!currentContact) return;

    const input = e.target.value.replace(/\D/g, '');
    if (input.length <= 10) {
      setCurrentContact({
        ...currentContact,
        phone: input
      });
    }
  };

  return (
    <Container className="py-4">
      {showAlert && (
        <Alert
          variant="success"
          className="position-fixed top-0 end-0 m-3"
          style={{ zIndex: 9999 }}
          onClose={() => setShowAlert(false)}
          dismissible
        >
          Contact deleted successfully!
        </Alert>
      )}

      <Card className="ssshadow-lg border-1 rounded-4 overflow-hidden">
        <Card.Header className="bg-gradient-primary text-white py-3">
          <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center text-dark">
              <PersonFill size={28} className="me-3" />
              <h4 className="mb-0 fw-bold">Supplier Contacts</h4>
            </div>
            <Button
              //   variant="light" 
              onClick={handleAddNew}
              className=" px-3 fw-medium  btn-primary d-flex align-items-center"
            >
              <PlusCircleFill className="me-2" />
              Add Contact
            </Button>
          </div>
        </Card.Header>

        <Card.Body>
          <div className="d-flex justify-content-between mb-4">
            <div className="w-50">
              <InputGroup>
                <Form.Control
                  type="search"
                  placeholder="Search contacts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="rrrrrounded-pill"
                />
                <Button variant="outline-secondary" className="rrrrrounded-pill">
                  <Search />
                </Button>
              </InputGroup>
            </div>
            <div className="d-flex">
              <Button variant="outline-secondary" className="me-2 rrrrrounded-pill">
                <Funnel className="me-1" />
                Filters
              </Button>
              <Button variant="outline-secondary" className="rrrrrounded-pill">
                <ArrowRepeat />
              </Button>
            </div>
          </div>

          <div className="table-responsive rounded-3 border">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th style={{ width: '5%' }}>#</th>
                  <th style={{ width: '25%' }}>Contact Person</th>
                  <th style={{ width: '30%' }}>Email</th>
                  <th style={{ width: '20%' }}>Phone</th>
                  <th style={{ width: '20%' }} className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredContacts.map((contact, index) => (
                  <tr key={contact.id} className="align-middle">
                    <td>
                      <Badge pill bg="primary" className="px-3 py-1">
                        {index + 1}
                      </Badge>
                    </td>
                    <td className="fw-semibold">
                      <div className="d-flex align-items-center">
                        <div className="bg-primary bg-opacity-10 p-2 rrrrrounded-circle me-3">
                          <PersonFill className="text-primary" size={18} />
                        </div>
                        <div>
                          {contact.name || <span className="text-muted">Not specified</span>}
                          <div className="text-muted small">ID: {contact.id}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="bg-primary bg-opacity-10 p-2 rrrrrounded-circle me-3">
                          <EnvelopeFill className="text-primary" size={18} />
                        </div>
                        {contact.email || <span className="text-muted">Not specified</span>}
                      </div>
                    </td>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="bg-primary bg-opacity-10 p-2 rrrrrounded-circle me-3">
                          <TelephoneFill className="text-primary" size={18} />
                        </div>
                        {contact.phone ? formatPhoneNumber(contact.phone) : <span className="text-muted">Not specified</span>}
                      </div>
                    </td>
                    <td className="text-end">
                      <OverlayTrigger
                        placement="top"
                        overlay={<Tooltip>Edit Contact</Tooltip>}
                      >
                        <Button
                          variant="outline-primary"
                          size="sm"
                          className="me-2 rrrrrounded-circle p-2"
                          onClick={() => handleEdit(contact)}
                        >
                          <PencilFill size={14} />
                        </Button>
                      </OverlayTrigger>
                      <OverlayTrigger
                        placement="top"
                        overlay={<Tooltip>Delete Contact</Tooltip>}
                      >
                        <Button
                          variant="outline-danger"
                          size="sm"
                          className="rrrrrounded-circle p-2"
                          onClick={() => handleDelete(contact.id)}
                        >
                          <TrashFill size={14} />
                        </Button>
                      </OverlayTrigger>
                    </td>
                  </tr>
                ))}
                {filteredContacts.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-5">
                      <div className="text-muted mb-2">
                        <InfoCircleFill size={32} />
                      </div>
                      <h5 className="text-muted">No contacts found</h5>
                      <p className="text-muted mb-0">
                        {searchTerm ? 'Try a different search term' : 'Click "Add Contact" to create one'}
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* Edit/Add Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered size="lg">
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold">
            {isEditing ? 'Edit Contact' : 'Add New Contact'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="pt-0">
          <Form>
            <FloatingLabel controlId="floatingName" label="Full Name" className="mb-3">
              <Form.Control
                type="text"
                name="name"
                value={currentContact?.name || ''}
                onChange={handleInputChange}
                placeholder=" "
                className="rounded-3 border-2"
              />
            </FloatingLabel>

            <FloatingLabel controlId="floatingEmail" label="Email Address" className="mb-3">
              <Form.Control
                type="email"
                name="email"
                value={currentContact?.email || ''}
                onChange={handleInputChange}
                placeholder=" "
                className="rounded-3 border-2"
              />
            </FloatingLabel>

            <FloatingLabel controlId="floatingPhone" label="Phone Number" className="mb-3">
              <Form.Control
                type="tel"
                name="phone"
                value={currentContact?.phone ? formatPhoneNumber(currentContact.phone) : ''}
                onChange={handlePhoneInput}
                placeholder=" "
                className="rounded-3 border-2"
                maxLength={14}
              />
            </FloatingLabel>
          </Form>
        </Modal.Body>
        <Modal.Footer className="border-0">
          <Button
            variant="outline-secondary"
            onClick={() => setShowModal(false)}
            className="rrrrrounded-pill px-4"
          >
            <XCircleFill className="me-2" />
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            className="rrrrrounded-pill px-4"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  className="me-2"
                />
                Saving...
              </>
            ) : (
              <>
                <CheckCircleFill className="me-2" />
                Save Changes
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default ContactComponent;