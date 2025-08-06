
import React from "react";
import { Modal, Button } from "react-bootstrap";

interface GenericSelectionModalProps {
  show: boolean;
  onHide: () => void;
  onSelect: (selectedItem: any) => void;
  title?: string;
  children: React.ReactNode;
  selectedItem?: any;
}

const GenericSelectionModal: React.FC<GenericSelectionModalProps> = ({
  show,
  onHide,
  onSelect,
  title = "Select Item",
  children,
  selectedItem
}) => {
  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{children}</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={() => selectedItem && onSelect(selectedItem)}
          disabled={!selectedItem}
        >
          OK
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default GenericSelectionModal;

