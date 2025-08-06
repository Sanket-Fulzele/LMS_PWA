import React, { useEffect, useState } from "react";
import {
    Form,
    Button,
    Card,
    Container,
    FloatingLabel,
    Row,
    Col,
    Alert,
} from "react-bootstrap";
import {
    BoxSeam,
    ArrowLeft,
    CheckCircleFill,
    ClipboardCheck,
    InfoCircle,
    Rulers,
    Tag,
    CalendarPlus,
} from "react-bootstrap-icons";
import { useNavigate } from "react-router-dom";
import "./InventoryItemForm.css";
import {
    IInventoryItem,
    InventoryItemFormProps,
} from "../../interfaces/InventoryItem";
import { toast } from "react-toastify";
import { APIs } from "../../services/HttpService";

const InventoryItemForm: React.FC<InventoryItemFormProps> = ({
    initialData,
    onSuccess,
    onCancel,
}) => {
    const [item, setItem] = useState<IInventoryItem>(
        initialData ?? {
            inventoryItemId: 0,
            supplierId: undefined,
            itemName: "",
            itemDescription: "",
            quantity: 0,
            weightKg: undefined,
            lengthCm: undefined,
            widthCm: undefined,
            heightCm: undefined,
            volumeCm3: undefined,
            itemType: "",
            natureOfGoods: "",
            declaredValue: undefined,
            specialInstructions: "",
            createdAt: new Date(),
            updatedAt: undefined,
        }
    );

    const [validated, setValidated] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (initialData) setItem(initialData);
    }, [initialData]);

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
    ) => {
        const { name, value } = e.target;

        setItem((prev) => ({
            ...prev,
            [name]: ["quantity"].includes(name)
                ? parseInt(value, 10) || 0
                : [
                    "weightKg",
                    "lengthCm",
                    "widthCm",
                    "heightCm",
                    "declaredValue",
                ].includes(name)
                    ? parseFloat(value) || undefined
                    : value,
        }));

        setShowSuccess(false);
    };

    useEffect(() => {
        if (
            item.lengthCm != null &&
            item.widthCm != null &&
            item.heightCm != null
        ) {
            setItem((prev) => ({
                ...prev,
                volumeCm3: +(prev.lengthCm! * prev.widthCm! * prev.heightCm!).toFixed(
                    2
                ),
            }));
        }
    }, [item.lengthCm, item.widthCm, item.heightCm]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const form = e.currentTarget as HTMLFormElement;

        if (form.checkValidity() === false) {
            e.stopPropagation();
            setValidated(true);
            return;
        }

        try {
            let resultId = 0;
            resultId = await APIs.inventoryItems.add(item);
            if (resultId > 0) {
                onSuccess?.(item);
                setShowSuccess(true);
                setValidated(false);
                toast.success("Address saved successfully!");
                if (!initialData) {
                    setItem({
                        inventoryItemId: 0,
                        supplierId: undefined,
                        itemName: "",
                        itemDescription: "",
                        quantity: 0,
                        weightKg: undefined,
                        lengthCm: undefined,
                        widthCm: undefined,
                        heightCm: undefined,
                        volumeCm3: undefined,
                        itemType: "",
                        natureOfGoods: "",
                        declaredValue: undefined,
                        specialInstructions: "",
                        createdAt: new Date(),
                        updatedAt: undefined,
                    });
                }
            } else {
                toast.error("Failed to save address.");
            }
        } catch (error) {
            console.error("Failed to save address:", error);
        } finally {
            setShowSuccess(false);
        }
    };

    return (
        <Container className="py-4">
            <Button
                variant="link"
                className="text-muted mb-3"
                onClick={onCancel || (() => navigate(-1))}
            >
                <ArrowLeft className="me-2" size={18} />
                Back to Inventory
            </Button>

            <Card className="shadow-lg">
                <Card.Header>
                    <div className="d-flex align-items-center">
                        <BoxSeam className="me-2 text-dark" size={24} />
                        <h4 className="mb-0 fw-bold text-dark">
                            {item.inventoryItemId
                                ? "Edit Inventory Item"
                                : "Add New Inventory Item"}
                        </h4>
                    </div>
                </Card.Header>

                <Card.Body>
                    {showSuccess && (
                        <Alert
                            variant="success"
                            dismissible
                            onClose={() => setShowSuccess(false)}
                            className="mb-4"
                        >
                            <div className="d-flex align-items-center">
                                <CheckCircleFill className="me-2" size={20} />
                                <div>
                                    <strong>Success!</strong> Item{" "}
                                    {item.inventoryItemId ? "updated" : "added"} successfully.
                                </div>
                            </div>
                        </Alert>
                    )}

                    <Form noValidate validated={validated} onSubmit={handleSubmit}>
                        {/* Basic Info */}
                        <div className="mb-4">
                            <div className="d-flex align-items-center mb-2">
                                <ClipboardCheck className="me-2 text-primary" />
                                <h5 className="mb-0">Item Details</h5>
                            </div>
                            <Row className="g-3">
                                <Col md={6}>
                                    <FloatingLabel controlId="itemName" label="Item Name">
                                        <Form.Control
                                            type="text"
                                            name="itemName"
                                            value={item.itemName}
                                            onChange={handleChange}
                                            required
                                            placeholder="Item name"
                                        />
                                        <Form.Control.Feedback type="invalid">
                                            Item name is required.
                                        </Form.Control.Feedback>
                                    </FloatingLabel>
                                </Col>
                                <Col md={3}>
                                    <FloatingLabel controlId="itemType" label="Item Type">
                                        <Form.Control
                                            type="text"
                                            name="itemType"
                                            value={item.itemType || ""}
                                            onChange={handleChange}
                                            placeholder="Item type"
                                        />
                                    </FloatingLabel>
                                </Col>
                                <Col md={3}>
                                    <FloatingLabel
                                        controlId="declaredValue"
                                        label="Declared Value"
                                    >
                                        <Form.Control
                                            type="number"
                                            name="declaredValue"
                                            value={item.declaredValue ?? ""}
                                            onChange={handleChange}
                                            placeholder="Declared value"
                                        />
                                    </FloatingLabel>
                                </Col>
                            </Row>
                        </div>

                        {/* Dimensions */}
                        <div className="mb-4">
                            <div className="d-flex align-items-center mb-2">
                                <Rulers className="me-2 text-primary" />
                                <h5 className="mb-0">Dimensions (cm)</h5>
                            </div>
                            <Row className="g-3">
                                <Col md={4}>
                                    <FloatingLabel controlId="lengthCm" label="Length">
                                        <Form.Control
                                            type="number"
                                            name="lengthCm"
                                            value={item.lengthCm ?? ""}
                                            onChange={handleChange}
                                            placeholder="Length"
                                        />
                                    </FloatingLabel>
                                </Col>
                                <Col md={4}>
                                    <FloatingLabel controlId="widthCm" label="Width">
                                        <Form.Control
                                            type="number"
                                            name="widthCm"
                                            value={item.widthCm ?? ""}
                                            onChange={handleChange}
                                            placeholder="Width"
                                        />
                                    </FloatingLabel>
                                </Col>
                                <Col md={4}>
                                    <FloatingLabel controlId="heightCm" label="Height">
                                        <Form.Control
                                            type="number"
                                            name="heightCm"
                                            value={item.heightCm ?? ""}
                                            onChange={handleChange}
                                            placeholder="Height"
                                        />
                                    </FloatingLabel>
                                </Col>
                            </Row>

                            {item.volumeCm3 != null && (
                                <div className="mt-2 text-muted small ps-1">
                                    📦 Estimated Volume: <strong>{item.volumeCm3} cm³</strong>
                                </div>
                            )}
                        </div>

                        {/* Other Info */}
                        <Row className="g-3 mb-4">
                            <Col md={6}>
                                <FloatingLabel
                                    controlId="natureOfGoods"
                                    label="Nature of Goods"
                                >
                                    <Form.Control
                                        type="text"
                                        name="natureOfGoods"
                                        value={item.natureOfGoods || ""}
                                        onChange={handleChange}
                                        placeholder="Nature of goods"
                                    />
                                </FloatingLabel>
                            </Col>
                            <Col md={6}>
                                <FloatingLabel controlId="weightKg" label="Weight (kg)">
                                    <Form.Control
                                        type="number"
                                        name="weightKg"
                                        value={item.weightKg ?? ""}
                                        onChange={handleChange}
                                        placeholder="Weight"
                                    />
                                </FloatingLabel>
                            </Col>
                        </Row>

                        {/* Special Instructions */}
                        <FloatingLabel
                            controlId="specialInstructions"
                            label="Special Instructions"
                            className="mb-4"
                        >
                            <Form.Control
                                as="textarea"
                                name="specialInstructions"
                                value={item.specialInstructions || ""}
                                onChange={handleChange}
                                style={{ height: "100px" }}
                                placeholder="Any special instructions"
                            />
                        </FloatingLabel>

                        {/* Form Actions */}
                        <div className="d-flex justify-content-end pt-3 gap-2 border-top">
                            <Button size="sm" type="submit" variant="primary">
                                {item.inventoryItemId ? "Update Item" : "Add Item"}
                            </Button>
                            <Button
                                size="sm"
                                variant="outline-secondary"
                                onClick={onCancel || (() => navigate(-1))}
                            >
                                Cancel
                            </Button>
                        </div>
                    </Form>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default InventoryItemForm;
