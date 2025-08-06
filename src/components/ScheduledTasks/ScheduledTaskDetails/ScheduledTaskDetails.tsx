import React, { useState, ReactNode, useEffect } from 'react';
import {
  Badge, Card, Accordion, useAccordionButton, Modal, Form, Button,
  Container,
  Spinner,
  Alert,
  Tooltip,
  OverlayTrigger
} from 'react-bootstrap';
import {
  Truck, Clock, CheckCircle, ArrowRepeat, GeoAlt, Person, Telephone, ExclamationTriangle, Receipt,
  Box, ChevronDown, ChevronUp, Search,
  FileEarmarkArrowDown
} from 'react-bootstrap-icons';
import './scheduledTaskDetails.css';
import PickupProcessComponent from './PickupProcessComponent';
import { useParams } from 'react-router-dom';
import PickupTimeline from '../../PickupTimeline';
import { GetPickType, IPickupType, IPickupDetailDTO, getPickupStatusLabel, PickupStatus } from '../../../interfaces/bookItem';
import { APIs, SERVERStaticContentRootPath } from '../../../services/HttpService';
import { useAuth } from '../../../context/AuthContext';

interface CustomToggleProps {
  children: (isOpen: boolean) => ReactNode;
  eventKey: string;
}

const CustomToggle: React.FC<CustomToggleProps> = ({ children, eventKey }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const decoratedOnClick = useAccordionButton(eventKey, () => {
    setIsOpen(prev => !prev);
  });

  return (
    <button
      type="button"
      className="accordion-toggle d-flex w-100 justify-content-between align-items-center p-0 bg-transparent border-0"
      onClick={decoratedOnClick}
    >
      {children(isOpen)}
    </button>
  );
};



export const pickupStatusConfig: Record<
  PickupStatus,
  { color: string; icon: any }
> = {
  [PickupStatus.Pending]: {
    color: '#FFC107',
    icon: <Clock color="#FFC107" className="me-2" />
  },
  [PickupStatus.Scheduled]: {
    color: '#6C757D',
    icon: <Clock color="#6C757D" className="me-2" />
  },
  [PickupStatus.YetToPick]: {
    color: '#0DCAF0',
    icon: <ArrowRepeat color="#0DCAF0" className="me-2" />
  },
  [PickupStatus.PickedUp]: {
    color: '#0D6EFD',
    icon: <ArrowRepeat color="#0D6EFD" className="me-2" />
  },
  [PickupStatus.PickedUpFailed]: {
    color: '#DC3545',
    icon: <ExclamationTriangle color="#DC3545" className="me-2" />
  },
  [PickupStatus.InTransit]: {
    color: '#198754',
    icon: <Truck color="#198754" className="me-2" />
  },
  [PickupStatus.Delivered]: {
    color: '#198754',
    icon: <CheckCircle color="#198754" className="me-2" />
  },
  [PickupStatus.DeliveredFailed]: {
    color: '#DC3545',
    icon: <ExclamationTriangle color="#DC3545" className="me-2" />
  }
};





const ScheduledTaskDetails: React.FC = () => {
  const { user } = useAuth() ?? {};
  const { pickupId } = useParams<{ pickupId: string }>();
  const [pickupType, setPickupType] = useState<IPickupType>(GetPickType(0));
  const [pickupData, setPickupData] = useState<IPickupDetailDTO | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [showProcess, setShowProcess] = useState(false);
  const [pickupItemArray, setPickupItemArray] = useState<any>([]);

  const loadPickupData = async (curPickupId: string | undefined) => {
    try {
      if (curPickupId) {

        const id = parseInt(curPickupId, 10); //convert string to number
        const data = await APIs.pickup.getById(id, 2);
        // const updatedItemData = {
        //   ...data,
        //   invoiceDetails: {
        //     invoiceId: 1,
        //     pickupId: 4,
        //     invoiceDetails: null,
        //     invoiceDate: "2025-07-30T00:00:00",
        //     dueDate: null,
        //     amount: 180000.0,
        //     taxAmount: 32400.0,
        //     totalAmountDue: 212400.0,
        //     currency: "INR",
        //     status: "Generated",
        //     paymentStatus: "Unpaid",
        //     paymentReceivedDate: null,
        //     createdAt: "2025-07-30T10:24:15.607",
        //     createdBy: null,
        //     updatedAt: null,
        //     invoiceFilePath: "/invoices/GeneratedInvoices/invoice_INV-0001.pdf"
        //   },
        // };


        console.error('Failed updatedItemData:', data);

        setPickupData(data);
        setPickupType(GetPickType(data.pickupStatusId));
        if (data.pickupItemsDetail?.length > 0) {
          setPickupItemArray(data.pickupItemsDetail || []);
        }
      }
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to load vehicle:', error);
    }
  };

  useEffect(() => {
    loadPickupData(pickupId);
  }, [pickupId]);

  const handleUpdateItemStatus = (itemId: number, status: number) => {
    setPickupItemArray((prev: any) =>
      prev.map((item: any) =>
        item.pickupItemId === itemId ? { ...item, itemStatus: status } : item
      )
    );
  };

  if (isLoading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
        <Spinner animation="border" variant="primary" role="status">
          <span className="visually-hidden">Loading vehicle...</span>
        </Spinner>
      </Container>
    );
  }

  if (!pickupData) {
    return (
      <Container className="py-4">
        <Alert variant="danger" className="text-center">
          Data not found
        </Alert>
      </Container>
    );
  }

  const handleGoToItems = () => {
    setShowProcess(false)
    loadPickupData(pickupId);
  }

  if (showProcess) {
    return (
      <PickupProcessComponent
        items={pickupItemArray}
        pickId={pickupData?.pickupId ?? 0}
        pickupTypeId={pickupType.PickupTypeId}
        onGoToItems={() => handleGoToItems()}
        onUpdateItemStatus={handleUpdateItemStatus}
      />
    );
  }



  return (
    <div className='mt-2 scheduledTaskDetailsDiv'>
      {/* Compact Search Section */}
      <div className="compact-search">
        <label htmlFor="mobileSearch" className="compact-search__label">Pickup</label>
        <div className="compact-search__group">
          <input
            type="text"
            id="mobileSearch"
            className="compact-search__input"
            placeholder="Search by Pickup ID"
          />
          <button type="button" className="compact-search__button">
            <Search size={16} />
          </button>
        </div>
      </div>

      {/* Header Section */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h3 className="pickup-id mb-2 fw-bold"> {pickupData?.pickupNumber} </h3>
          <Badge pill className="pickup-badge d-flex align-items-center px-2 py-1 bg-light text-dark">
            <Truck size={14} className="me-2" />
            <span> {pickupType.PickupType} </span>
          </Badge>
        </div>


        {pickupData?.pickupStatusId && (() => {
          const status = pickupData.pickupStatusId;
          const config = pickupStatusConfig[status as PickupStatus];
          if (!config) return null;
          return (
            <div
              className="pickup-status-indicator"
              style={{
                backgroundColor: `${config.color}20`,
                border: `1px solid ${config.color}`,
                borderRadius: '20px',
                padding: '0.375rem 0.75rem',
              }}
            >
              <div className="d-flex align-items-center">
                {config.icon}
                <span style={{ color: config.color }}>
                  {getPickupStatusLabel(status)}
                </span>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Invoice Section */}

      {pickupData?.invoiceDetails && (
        <div className="invoice-section mt-3">
          <Card className="border-rounded-card">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div className="d-flex align-items-center">
                  <Receipt size={18} className="me-2 text-warning" />
                  <h4 className="mb-0 invoice-section-heading">Invoice Details</h4>
                </div>

                <OverlayTrigger
                  placement="top"
                  overlay={
                    <Tooltip id="invoice-pdf-tooltip">
                      {pickupData?.invoiceDetails?.invoiceFilePath
                        ? 'View Invoice PDF'
                        : 'Invoice file not available'}
                    </Tooltip>
                  }
                >
                  <span className="d-inline-block">
                    <Button
                      variant="outline-primary"
                      size="sm"
                      disabled={!pickupData?.invoiceDetails?.invoiceFilePath}
                      style={
                        !pickupData?.invoiceDetails?.invoiceFilePath
                          ? { pointerEvents: 'none' }
                          : {}
                      }
                      onClick={() => {
                        const rawPath = pickupData?.invoiceDetails?.invoiceFilePath;
                        if (!rawPath) return;

                        const formattedPath = rawPath
                          .replace(/^.*\\wwwroot\\/, '')
                          .replace(/\\/g, '/');
                        const fullUrl = `${SERVERStaticContentRootPath}${formattedPath}`;
                        window.open(fullUrl, '_blank');
                      }}
                    >
                      View Invoice PDF
                    </Button>
                  </span>
                </OverlayTrigger>
              </div>

              <div className="invoice-text">
                <p><strong>Invoice Number:</strong> {pickupData?.invoiceDetails.invoiceId}</p>
                <p>
                  <strong>Invoice Date:</strong>{' '}
                  {new Date(pickupData?.invoiceDetails.invoiceDate).toLocaleDateString()}
                </p>
              </div>
            </Card.Body>
          </Card>
        </div>
      )}

      {/* Location Details Section */}
      <div className="location-section">
        <h4 className="location-heading mb-3">Location Details:</h4>

        {/* Pickup Address Card */}
        <Card className="mb-3 address-card">
          <Card.Body>
            <h5 className="address-type mb-3">Pickup Address</h5>
            <div className="address-detail">
              <div className="d-flex mb-2">
                <GeoAlt size={16} className="me-2 mt-1 icon" />
                <div>
                  <div className="fw-semibold">Full Address</div>
                  <div>{pickupData?.pickupAddress?.addressLine1},</div>
                  {pickupData?.pickupAddress?.addressLine2 && <div>{pickupData?.pickupAddress?.addressLine2},</div>}
                  <div>
                    {pickupData?.pickupAddress?.city},&nbsp;
                    {pickupData?.pickupAddress?.state},&nbsp;
                    {pickupData?.pickupAddress?.country}
                  </div>
                  <div>{pickupData?.pickupAddress?.pincode}</div>
                  <div className="text-muted small">Landmark: {pickupData?.pickupAddress?.landmark}</div>
                </div>
              </div>
              <div className="d-flex mb-2">
                <Person size={16} className="me-2 mt-1 icon" />
                <div>
                  <div className="fw-semibold">Contact Person</div>
                  <div>{pickupData?.supplier?.supplierName}</div>
                </div>
              </div>
              <div className="d-flex">
                <Telephone size={16} className="me-2 mt-1 icon" />
                <div>
                  <div className="fw-semibold">Contact Number</div>
                  <div>{pickupData?.supplier?.phone}</div>
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>

        {/* Delivery Address Card */}
        <Card className="address-card">
          <Card.Body>
            <h5 className="address-type mb-3">Delivery Address</h5>
            <div className="address-detail">
              <div className="d-flex mb-2">
                <GeoAlt size={16} className="me-2 mt-1 icon" />
                <div>
                  <div className="fw-semibold">Full Address</div>
                  <div>{pickupData?.deliveryAddress?.addressLine1},</div>
                  {pickupData?.deliveryAddress?.addressLine2 && <div>{pickupData?.deliveryAddress?.addressLine2},</div>}
                  <div>
                    {pickupData?.deliveryAddress?.city},&nbsp;
                    {pickupData?.deliveryAddress?.state},&nbsp;
                    {pickupData?.deliveryAddress?.country}
                  </div>
                  <div>{pickupData?.deliveryAddress?.pincode}</div>
                  <div className="text-muted small">Landmark: {pickupData?.deliveryAddress?.landmark}</div>
                </div>
              </div>
              <div className="d-flex mb-2">
                <Person size={16} className="me-2 mt-1 icon" />
                <div>
                  <div className="fw-semibold">Contact Person</div>
                  <div>{pickupData?.deliveryRecipientName}</div>
                </div>
              </div>
              <div className="d-flex">
                <Telephone size={16} className="me-2 mt-1 icon" />
                <div>
                  <div className="fw-semibold">Contact Number</div>
                  <div>{pickupData?.deliveryRecipientContactNumber}</div>
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>

      {pickupData?.overallInstructionsForDriver && (
        <div className="instructions-section mt-3">
          <Card className="border-rounded-card">
            <Card.Body>
              <div className="d-flex align-items-center mb-2">
                <ExclamationTriangle size={18} className="me-2 text-warning" />
                <h4 className="mb-0 instructions-section-heading">Special Instructions</h4>
              </div>
              <div className="instructions-text">
                {pickupData?.overallInstructionsForDriver}

              </div>
            </Card.Body>
          </Card>
        </div>
      )}

      {/* PickupTimeline */}
      <div className="instructions-section mt-3">
        <Card className="border-rounded-card">
          <Card.Body>
            <div className="d-flex align-items-center mb-2">
              <h4 className="mb-0 instructions-section-heading">PickupTimeline</h4>
            </div>
            <div className="instructions-text">
              <PickupTimeline
                pickupId={pickupData?.pickupId ?? 0}
                onLoaded={(data) => console.log('Timeline loaded:', data)}
              />

            </div>
          </Card.Body>
        </Card>
      </div>



      <div className="items-section mt-4">
        <h4 className="items-heading mb-3 text-dark">Item/Package List</h4>

        <Accordion className="custom-accordion">
          {pickupItemArray.map((item: any, index: any) => (
            <Card key={item.pickupItemId} className="mb-3">
              <Card.Header className="p-3 card-header-details-accordion bg-white">
                <CustomToggle eventKey={index.toString()}>
                  {(isOpen) => (
                    <div className="d-flex align-items-center justify-content-between w-100">
                      <div className="d-flex align-items-center justify-content-between">
                        <Box size={20} className="me-3 text-primary" />
                        <span className="fw-semibold text-dark">{item.itemName}</span>
                      </div>

                      <div className='d-flex gap-3 align-items-center'>
                        <span className="custom-label-badge">{item?.pickupItemStatusName}</span>
                        <div className="accordion-arrow">
                          {isOpen ? (
                            <ChevronUp size={18} className="text-muted" />
                          ) : (
                            <ChevronDown size={18} className="text-muted" />
                          )}
                        </div>
                      </div>

                    </div>
                  )}
                </CustomToggle>
              </Card.Header>

              <Accordion.Collapse eventKey={index.toString()}>
                <Card.Body className="p-3 bg-light">
                  <div className="item-details">
                    <div className="detail-row mb-2">
                      <span className="detail-label fw-medium">Description:</span>
                      <span className="text-dark">{item.itemDescription}</span>
                    </div>
                    <div className="detail-row mb-2">
                      <span className="detail-label fw-medium">Quantity:</span>
                      <span className="text-dark">{item.quantity}</span>
                    </div>
                    <div className="detail-row mb-2">
                      <span className="detail-label fw-medium">Weight:</span>
                      <span className="text-dark">{item.weightKg} kg</span>
                    </div>
                    <div className="detail-row mb-2">
                      <span className="detail-label fw-medium">Item Type:</span>
                      <span className="text-dark">{item.itemType}</span>
                    </div>
                    <div className="detail-row mb-2">
                      <span className="detail-label fw-medium">Nature of Goods:</span>
                      <span className="text-dark">{item.natureOfGoods}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label fw-medium">Special Instruction:</span>
                      <span className="text-dark">{item.specialInstructions}</span>
                    </div>
                  </div>
                </Card.Body>
              </Accordion.Collapse>
            </Card>
          ))}
        </Accordion>
      </div>

      <div className='mt-2 d-flex justify-content-end gap-3'>
        {/* <Button variant="success" className="d-flex align-items-center gap-2">
          <FileEarmarkArrowDown className="me-1" />
          Download Invoice
        </Button> */}
        {user?.roles?.includes(2) &&
          ![5, 7, 8].includes(pickupData?.pickupStatusId) &&
          <Button onClick={() => setShowProcess(true)}>
            {pickupType?.PickupType === "Pickup" ? "Start Picking" : "Start Delivery"}
          </Button>
        }

      </div>


    </div>
  );
};

export default ScheduledTaskDetails;