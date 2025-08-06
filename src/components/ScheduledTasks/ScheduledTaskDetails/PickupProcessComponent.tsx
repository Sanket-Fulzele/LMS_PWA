import React, { useEffect, useRef, useState } from "react";
import { Button, Card, Col, Container, Form, Modal, Row } from "react-bootstrap";
import SignatureComponent from "./SignatureComponent";
import "./PickupProcessComponent.css";
import { Box, Plus, PlusCircle } from "react-bootstrap-icons";
import { EPickupItemStatus, getPickupItemStatusByPickupTypeId, getPickupItemStatusLabel, IPickupItemChangeStatusRequest, IPickupItemDetails } from "../../../interfaces/pickUpItems";
import { APIs, SERVERStaticContentRootPath } from "../../../services/HttpService";
import { useNavigate } from "react-router-dom";
import LoadingComponent from "../../Loading/Loading";

interface PickupProcessProps {
  pickId: number;
  pickupTypeId: number; // Pickup or Deliver
  items: IPickupItemDetails[];
  onGoToItems: () => void;
  onUpdateItemStatus: (itemId: number, status: number) => void;
}

const CustomLabel = ({
  label,
  value,
  controlId,
}: {
  label: string;
  value: string | number;
  controlId?: string;
}) => (
  <Form.Group as={Row} className="px-0 align-items-center" controlId={controlId}>
    <Col xs={5}>
      <label htmlFor={controlId} className="fw-semibold text-nowrap mb-0 small-label">
        {label}
      </label>
    </Col>
    <Col xs={7}>
      <label className="d-block px-2 mb-0 small-value">{value}</label>
    </Col>
  </Form.Group>
);



const PickupProcessComponent: React.FC<PickupProcessProps> = ({
  pickId,
  pickupTypeId,
  items,
  onGoToItems,
  onUpdateItemStatus,
}) => {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [comments, setComments] = useState<string[]>(Array(items.length).fill(""));
  const [updatedItems, setUpdatedItems] = useState<IPickupItemDetails[]>([...items]);
  const [itemStatusOptionsToSelect, setItemStatusOptionsToSelect] = useState<EPickupItemStatus[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    const statuses = getPickupItemStatusByPickupTypeId(pickupTypeId);
    setItemStatusOptionsToSelect(statuses);
  }, [pickupTypeId]);

  const [itemStatusData, setItemStatusData] = useState<IPickupItemChangeStatusRequest[]>([]);


  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [photos, setPhotos] = useState<string[][]>(Array(items.length).fill([]));
  const [savedPhotos, setSavedPhotos] = useState<any[]>([]); // To store saved photos

  const [isCameraLoading, setIsCameraLoading] = useState(false);


  const item = updatedItems[current];
  const isLast = current === items.length - 1;

  useEffect(() => {
    if (item && Array.isArray(item.imagePaths) && item.imagePaths.length > 0) {
      const uploadedPhotos: string[] = item.imagePaths.map(
        (photo: string) => `${SERVERStaticContentRootPath}${photo}`
      );
      setSavedPhotos(uploadedPhotos);
    }
  }, [item]);



  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const updated = [...comments];
    updated[current] = e.target.value;
    setComments(updated);
  };

  const handleStatusUpdate = async (itemStatusId: EPickupItemStatus) => {
    if (!item.pickupItemId) return;

    setIsLoading(true);

    onUpdateItemStatus(item?.pickupItemId ?? 0, itemStatusId);

    const payload: IPickupItemChangeStatusRequest = {
      pickupItemId: item.pickupItemId,
      pickupTypeId: pickupTypeId,
      pickupItemStatusId: itemStatusId,
      comment: comments[current] || "",
      imageCodes: photos[current],
    };
    //TODO : loader when calling API
    //TODO : button css as per ItemStatusId btter to make like <btn-changestatus{statusid}>
    //TODO : when changed status, show the label below : current Status : getPickupItemStatusLabel(statusId) : keep it bold bigger , this is to tell customer that this is new

    const data = await APIs.pickup.updatePickupItemStatus(payload);
    if (data) {
      const newItems = [...updatedItems];
      newItems[current].pickupItemStatusId = itemStatusId;
      setUpdatedItems(newItems);
    }
    setIsLoading(false);
  };

  const handleNext = () => {
    if (isLast) {
      console.log("Final Payload:", itemStatusData);
      console.log("Updated Items:", updatedItems);
      setCurrent(current + 1);
    } else {
      setCurrent((prev) => Math.min(prev + 1, items.length));
    }
  };

  if (current === items.length) {
    return (
      <Container className="mt-4">
        <SignatureComponent pickId={pickId} pickupTypeId={pickupTypeId} />
      </Container>
    );
  }
  // ======== Camera Code ========


  const startCamera = async () => {
    setIsCameraLoading(true);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setError('');
    } catch (err) {
      setError('Camera access denied. Please enable camera permissions.');
    } finally {
      setIsCameraLoading(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    }
  };

  const takePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const photoData = canvas.toDataURL('image/jpeg');
        setPhotos(prev => {
          const updated = [...prev];
          updated[current] = [...updated[current], photoData];
          return updated;
        });
        stopCamera();
        setShowModal(false);
      }
    }
  };


  const removePhoto = (index: number) => {
    setPhotos(prev => {
      const updated = [...prev];
      updated[current] = updated[current].filter((_, i) => i !== index);
      return updated;
    });
  };

  // useEffect(() => {
  //   return () => {
  //     stopCamera();
  //   };
  // }, []);
  // ========= Camera Code  =======


  return (
    <Container fluid className="pickup-mobile-container px-3">
      <div className="pickup-content">
        <h6 className="text-center mb-3">
          Item {current + 1} of {items.length}
        </h6>


        <div>
          <Card className="mb-3">
            <Card.Header className="p-3 card-header-details-accordion bg-white">
              <div className="d-flex align-items-center justify-content-between w-100">
                <div className="d-flex align-items-center justify-content-between">
                  <Box size={20} className="me-3 text-primary" />
                  <span className="fw-semibold text-dark">{item.itemName}</span>
                </div>

                <div className='d-flex gap-3 align-items-center'>
                  <span className="custom-label-badge">{item?.pickupItemStatusName}</span>
                </div>
              </div>
            </Card.Header>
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
                  <span className="detail-label fw-medium">Special Instructions:</span>
                  <span className="text-dark">{item.specialInstructions || 'No special instructions'}</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </div>

        <Form>
          <Form.Group className="mb-4" controlId={`comment-${item.pickupItemId}`}>
            <Form.Label className="fw-semibold small-label">Comments</Form.Label>
            <Form.Control
              type="text"
              size="sm"
              placeholder="Enter comment"
              value={comments[current]}
              onChange={handleChange}
            />
          </Form.Group>
        </Form>

        <div className="container-fluid p-0 mb-3">
          <div className="row g-2">

            {(
              updatedItems[current]?.pickupItemStatusId != null &&
              itemStatusOptionsToSelect.includes(updatedItems[current].pickupItemStatusId as EPickupItemStatus)
            ) ? <>
              {(photos[current]?.length > 0 ? photos[current] : savedPhotos.length > 0 ? savedPhotos : []).map((photo, index) => (
                <div key={index} className="col-4 col-lg-2">
                  <div className="photo-card">
                    <img src={photo} alt={`Order ${index + 1}`} />
                  </div>
                </div>
              ))}
            </>
              :
              <>
                <div className="col-4 col-lg-2">
                  <div className="plus-card"
                    onClick={() => {
                      setShowModal(true);
                      startCamera();
                    }}
                  >
                    <PlusCircle className="plus-icon" />
                  </div>
                </div>

                {photos[current].map((photo, index) => (
                  <div key={index} className="col-4 col-lg-2">
                    <div className="photo-card">
                      <img src={photo} alt={`Order ${index + 1}`} />
                      <button
                        className="mobile-remove-btn"
                        onClick={() => removePhoto(index)}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </>
            }
          </div>
        </div>

        <div className="action-buttons">
          <div className="d-flex justify-content-end gap-2">
            {itemStatusOptionsToSelect.map((statusId) => (
              <button
                key={statusId}
                className={`custom-button ${statusId === EPickupItemStatus.Cancelled ? 'btn-cancel' :
                  statusId === EPickupItemStatus.Failed ? 'btn-warning' : 'btn-success'}`}
                onClick={() => handleStatusUpdate(statusId)}
                disabled={(
                  updatedItems[current]?.pickupItemStatusId != null &&
                  itemStatusOptionsToSelect.includes(updatedItems[current].pickupItemStatusId as EPickupItemStatus)
                )}
              >
                {getPickupItemStatusLabel(statusId)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {updatedItems[current]?.pickupItemStatusId !== 1 &&
        <div className="custom-label-container mt-3">This Item is {" "}
          {getPickupItemStatusLabel(updatedItems[current]?.pickupItemStatusId as EPickupItemStatus)}
        </div>
      }


      <div className="pickup-footer-sticky d-flex justify-content-between align-items-center p-3 bg-white border-top shadow-sm">
        <Button
          size="sm"
          variant="primary"
          onClick={() => setCurrent((prev) => Math.max(prev - 1, 0))}
          disabled={current === 0}
        >
          Back
        </Button>

        <Button variant="outline-primary" size="sm"
          onClick={onGoToItems}
        >
          Go to Items
        </Button>

        <Button
          size="sm"
          onClick={handleNext}
          disabled={
            !(
              updatedItems[current]?.pickupItemStatusId != null &&
              itemStatusOptionsToSelect.includes(updatedItems[current].pickupItemStatusId as EPickupItemStatus)
            )
          }
        >
          {isLast ? "Finish & Sign" : "Next"}
        </Button>
      </div>


      <Modal
        show={showModal}
        onHide={() => {
          stopCamera();
          setShowModal(false);
        }}
        centered
        backdrop="static"
        className="mobile-camera-modal"
      >
        <Modal.Header closeButton className="mobile-modal-header">
          <Modal.Title className="mobile-modal-title">Take Photo</Modal.Title>
        </Modal.Header>
        <Modal.Body className="mobile-modal-body">
          {error ? (
            <div className="mobile-error-message">
              <p>{error}</p>
              <button
                className="mobile-close-btn"
                onClick={() => setShowModal(false)}
              >
                Close
              </button>
            </div>
          ) : (
            <>
              <div className="mobile-camera-frame">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="mobile-camera-preview"
                  width="100%"
                />
                {isCameraLoading && (
                  <div className="mobile-camera-loading">
                    <div className="mobile-spinner"></div>
                  </div>
                )}
              </div>
              <div className="d-flex justify-content-end">
                <Button
                  onClick={takePhoto}
                  disabled={!stream || isCameraLoading}
                >
                  Capture
                </Button>
              </div>
            </>
          )}
        </Modal.Body>
      </Modal>

      <LoadingComponent loading={isLoading} />
    </Container>
  );
};

export default PickupProcessComponent;
