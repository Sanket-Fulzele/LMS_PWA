import React, { useEffect, useState } from 'react';
import { Form, Button, Card, Container, Table, Row, Col, Badge, Dropdown, Spinner, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import './InventoryItemList.css';
import { IInventoryItem } from '../../interfaces/InventoryItem';
import {
  PlusCircle, PencilFill, TrashFill, ThreeDotsVertical,
  Search, FunnelFill, PrinterFill, Box, CheckCircleFill
} from 'react-bootstrap-icons';
import { APIs } from '../../services/HttpService';

const InventoryItemList: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [deletedItemName, setDeletedItemName] = useState<string | null>(null);
  const [inventoryItems, setInventoryItems] = useState<IInventoryItem[]>([]);

  const loadInventoryItem = async () => {
    try {
      const data = await APIs.inventoryItems.getAll();
      setInventoryItems(data);
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to load inventory items:', error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadInventoryItem();
  }, []);

  const filteredItems = inventoryItems.filter(item => {
    const matchesSearch =
      item.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.itemDescription.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      filterCategory === 'all' ||
      item.itemDescription.toLowerCase() === filterCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  const handleDelete = async (id: number | undefined) => {
    if (!id || id <= 0) return;

    try {
      const deleted = await APIs.inventoryItems.delete(id);
      if (deleted > 0) {
        const deletedItem = inventoryItems.find(i => i.inventoryItemId === id);
        setInventoryItems(prev => prev.filter(item => item.inventoryItemId !== id));
        setDeletedItemName(deletedItem?.itemName || '');
        setShowDeleteAlert(true);
        setTimeout(() => setShowDeleteAlert(false), 3000);
      }
    } catch (error) {
      console.error('Error deleting inventory item:', error);
    }
  };

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-2">
            <Box className="me-2" size={28} /> Inventory Management
          </h4>
          <p className="text-muted mb-0">Manage your inventory items</p>
        </div>
        <Link to="/inventoryItems/new">
          <Button size="sm" variant="primary">
            <PlusCircle className="me-2 mb-1" /> Add Item
          </Button>
        </Link>
      </div>

      {/* Success Delete Alert */}
      {showDeleteAlert && (
        <Alert
          variant="success"
          className="shadow-sm d-flex align-items-center"
          dismissible
          onClose={() => setShowDeleteAlert(false)}
        >
          <CheckCircleFill className="me-2" size={20} />
          Inventory item <strong>{deletedItemName}</strong> deleted successfully.
        </Alert>
      )}

      <Card className="mb-4 shadow-sm border-0">
        <Card.Body>
          <Row className="g-3 align-items-center">
            <Col md={6} lg={4}>
              <div className="input-group custom-input-group">
                <span className="input-group-text bg-white border-end-0">
                  <Search className="text-muted" />
                </span>
                <Form.Control
                  size="sm"
                  type="text"
                  placeholder="Search items..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="border-start-0"
                />
              </div>
            </Col>
            <Col md={6} lg={4}>
              <div className="input-group custom-input-group">
                <span className="input-group-text bg-white border-end-0">
                  <FunnelFill className="text-muted" />
                </span>
                <Form.Select
                  size="sm"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <option value="all">All Categories</option>
                  <option value="Construction">Construction</option>
                  <option value="Food">Food</option>
                  <option value="Automotive">Automotive</option>
                </Form.Select>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className="shadow-sm">
        <Card.Header className="bg-white border-bottom-0 py-3 px-4">
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0 fw-semibold">Inventory List</h5>
            <Button variant="link" className="text-muted p-0">
              <PrinterFill size={18} />
            </Button>
          </div>
        </Card.Header>
        <Card.Body className="p-0">
          {isLoading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-2 text-muted">Loading items...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-5">
              <Box size={48} className="text-muted mb-3 opacity-50" />
              <h5 className="text-muted mb-2">No items found</h5>
              <p className="text-muted mb-4">Add your first item to get started</p>
              <Link to="/inventoryItems/new">
                <Button size="sm" variant="primary">
                  <PlusCircle className="me-2 mb-1" /> Add Item
                </Button>
              </Link>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead>
                  <tr>
                    <th className="ps-4">ID</th>
                    <th>Item Name</th>
                    <th>Type</th>
                    <th>Quantity</th>
                    <th>Weight (kg)</th>
                    <th className="pe-4 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map(item => (
                    <tr key={item.inventoryItemId}>
                      <td className="ps-4 fw-semibold">{item.inventoryItemId}</td>
                      <td>{item.itemName}</td>
                      <td>
                        <Badge bg="info">{item.itemType || 'N/A'}</Badge>
                      </td>
                      <td>{item.quantity}</td>
                      <td>{item.weightKg ?? 'N/A'}</td>
                      <td className="pe-4">
                        <div className="d-flex justify-content-end gap-2">
                          <Link to={`/inventoryItems/edit/${item.inventoryItemId}`}>
                            <Button variant="outline-primary" size="sm">
                              <PencilFill size={16} />
                            </Button>
                          </Link>
                          <Dropdown>
                            <Dropdown.Toggle variant="" size="sm" className='border border-secondary'>
                              <ThreeDotsVertical size={16} />
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                              <Dropdown.Item as={Link} to={`/inventoryItems/edit/${item.inventoryItemId}`}>
                                <PencilFill className="me-2" /> Edit
                              </Dropdown.Item>
                              <Dropdown.Divider />
                              <Dropdown.Item
                                className="text-danger"
                                onClick={() => handleDelete(item.inventoryItemId)}
                              >
                                <TrashFill className="me-2" /> Delete
                              </Dropdown.Item>
                            </Dropdown.Menu>
                          </Dropdown>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default InventoryItemList;
