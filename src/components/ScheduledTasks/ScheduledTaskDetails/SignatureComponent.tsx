import React, { useEffect, useRef, useState } from "react";
import { Button, Container, Row, Col, Form } from "react-bootstrap";
import SignatureCanvas from "react-signature-canvas";
import { GetPickType, IPickupType, IPickupChangeStatusRequest } from "../../../interfaces/bookItem";
import LoadingComponent from "../../Loading/Loading";
import { APIs } from "../../../services/HttpService";
import { useNavigate } from "react-router-dom";
import { getPickupStatusLabel, getStatusByPickupTypeId, PickupStatus } from "../../../interfaces/bookItem";

const SignatureComponent: React.FC<{ pickId: number, pickupTypeId: number }> = ({ pickId, pickupTypeId }) => {
  const sigPadRef = useRef<SignatureCanvas>(null);
  const [pickupType, setPickupType] = useState<IPickupType>(GetPickType(pickupTypeId));
  const navigate = useNavigate();
  const [signatureUrl, setSignatureUrl] = useState<string | null>(null);
  const [comment, setComment] = useState<string>("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);


  const [itemScheduledOptionsToSelect, setItemScheduledOptionsToSelect] = useState<PickupStatus[]>([]);

    useEffect(() => {
      const statuses = getStatusByPickupTypeId(pickupTypeId);
      setItemScheduledOptionsToSelect(statuses);
    }, [pickupTypeId]);

  const handleScheduledStatusUpdate = async (statusId: PickupStatus) => {
    setIsLoading(true);
    const pad = sigPadRef.current;
    if (pad && !pad.isEmpty()) {
      // S get canvas without trimming
      const canvas = pad.getCanvas();
      const dataUrl = canvas.toDataURL("image/png");

      const payload: IPickupChangeStatusRequest = {
        pickupId: pickId,
        // pickupStatusId: pickupTypeId,
        pickupStatusId: statusId,
        comment: comment,
        signImageCodes: dataUrl ? [dataUrl] : [],
      }

      const data = await APIs.pickup.updatePickupStatus(payload);

      if (data) {
        setSignatureUrl(dataUrl);
        setSuccess(true);
        stopLoading();
      }

    } else {
      alert("Please provide a signature before saving.");
    }

  }



  let buttonLabel: string | undefined;
  switch (pickupTypeId) {
    case 1:
      buttonLabel = "Picked & Generate Receipt";
      break;
    case 2:
      buttonLabel = "Delivered & Generate Invoice";
      break;
    default:
      buttonLabel = undefined;
      break;
  }

  const stopLoading = () => {
    setIsLoading(false);
    navigate("/scheduledtasks")
  }

  // const handleSave = async () => {
  //   // setIsLoading(true);
  //   const pad = sigPadRef.current;
  //   if (pad && !pad.isEmpty()) {
  //     // S get canvas without trimming
  //     const canvas = pad.getCanvas();
  //     const dataUrl = canvas.toDataURL("image/png");

  //     const payload: IPickupChangeStatusRequest = {
  //       pickupId: pickId,
  //       pickupStatusId: pickupTypeId,
  //       comment: comment,
  //       signImageCodes: dataUrl ? [dataUrl] : [],
  //     }

  //     const data = await APIs.pickup.updatePickupStatus(payload);

  //     if (data) {
  //       setSignatureUrl(dataUrl);
  //       setSuccess(true);
  //       stopLoading();
  //     }

  //   } else {
  //     alert("Please provide a signature before saving.");
  //   }
  // };



  const handleClear = () => {
    sigPadRef.current?.clear();
    setSignatureUrl(null);
    setSuccess(false);
  };

  return (
    <Container className="mt-4">
      <h5 className="text-center">{pickupType.PickupType} Confirmation Signature</h5>

      <Form.Group controlId="commentInput" className="my-3">
        <Form.Label>Comment</Form.Label>
        <Form.Control
          type="text"
          placeholder="Enter any comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          autoComplete="off"
        />
      </Form.Group>

      <div
        className="mx-auto my-3 border border-secondary"
        style={{ width: "100%", maxWidth: 300, height: 200, overflow: "hidden", borderRadius: 4 }}
      >
        <SignatureCanvas
          ref={sigPadRef}
          penColor="black"
          canvasProps={{
            width: 500,
            height: 200,
            className: "sigCanvas",
            style: { borderRadius: 4, backgroundColor: "#fff" },
          }}
        />
      </div>

      <Row className="justify-content-center mb-3">
        <Col xs="auto">
          <Button size="sm" variant="secondary" onClick={handleClear}>
            Clear
          </Button>
        </Col>
        <Col xs="auto">
          {/* <Button size="sm" variant="primary" onClick={handleSave}>
            {buttonLabel}
          </Button> */}

          {itemScheduledOptionsToSelect.map((statusId) => (
            <button
              key={statusId}
              className={`custom-button mx-2 
              ${statusId === PickupStatus.PickedUpFailed || statusId === PickupStatus.DeliveredFailed ? 'btn-warning' :
                  statusId === PickupStatus.PickedUp || statusId === PickupStatus.Delivered ? 'btn-success' : 'btn-success'}`}
              onClick={() => handleScheduledStatusUpdate(statusId)}
            >
              {getPickupStatusLabel(statusId)}
            </button>
          ))}


        </Col>
      </Row>

      {/* Signature Preview */}
      {/* {success && signatureUrl && (
        <div className="text-center">
          <p className="text-start">
            Pick ID: <strong>{pickId}</strong>
            {comment && (
              <p className="text-start">
                Comment: <strong>{comment}</strong>
              </p>
            )}
          </p>

          <div className="mt-3">
            <img
              src={signatureUrl}
              alt="Signature Preview"
              style={{ maxWidth: "100%", border: "1px solid #ccc", borderRadius: 8 }}
            />
          </div>
        </div>
      )} */}

      <LoadingComponent loading={isLoading} />
    </Container>
  );
};

export default SignatureComponent;