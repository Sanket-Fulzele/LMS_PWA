import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Table, Container, Badge, Card, Row, Col, Spinner } from 'react-bootstrap';
import {
    PersonFill,
    Truck
} from 'react-bootstrap-icons';
import { APIs } from '../../services/HttpService';
import './PickupGeneralCardView.css';
import { PickupDetailGeneralCardGridDTO, PickupDetailGeneralCardGridFilter } from '../../interfaces/PickupGeneralCardView';
import { Role } from '../../interfaces/Role';
import { Modal, Button } from 'react-bootstrap';
import { X } from 'react-bootstrap-icons';
import { DropdownItem } from '../../interfaces/allInterface';
import { log } from 'console';



// Define the DTO type for suppliers (replace fields with actual structure if known)

const PickupGeneralCardView: React.FC = () => {
    const [pickups, setPickups] = useState<PickupDetailGeneralCardGridDTO[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [todayPickedDriverList, setTodayPickedDriverList] = useState<PickupDetailGeneralCardGridDTO[]>([]);
    const [pickedForDriverList, setpickedForDriverList] = useState<PickupDetailGeneralCardGridDTO[]>([]);
    const [pickedDriverNotAssignList, setPickedDriverNotAssignList] = useState<PickupDetailGeneralCardGridDTO[]>([]);
    const [pendingDriverList, setPindingDriverList] = useState<PickupDetailGeneralCardGridDTO[]>([]);

    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedPickupId, setSelectedPickupId] = useState<number | null>(null);
    const [selectedPickupNumber, setSelectedPickupNumber] = useState<string | null>(null);
    const [roleUserId, setRoleUserId] = useState<number | null>(null);
    const [drivers, setDrivers] = useState<DropdownItem[]>([]);
    const [vehicles, setVehicles] = useState<DropdownItem[]>([]);
    const [selectedDriverId, setSelectedDriverId] = useState('');
    const [selectedVehicleId, setSelectedVehicleId] = useState('');

    const handleAssignClick = (pickup: PickupDetailGeneralCardGridDTO) => {
        if (!pickup?.pickupId || !pickup?.pickupNumber) return;

        setSelectedPickupId(pickup.pickupId);
        setSelectedPickupNumber(pickup.pickupNumber);
        setShowAssignModal(true);

        const matchedDriver = drivers.find(driver => driver.name === pickup.driverName);
        const matchedVehicle = vehicles.find(vehicle => vehicle.name === pickup.vehicleNumber);

        setSelectedDriverId(matchedDriver ? matchedDriver.id.toString() : '');
        setSelectedVehicleId(matchedVehicle ? matchedVehicle.id.toString() : '');
    };


    useEffect(() => {
        loadDropdowns();
    }, []);

    const loadDropdowns = async () => {
        try {
            const [drivers, vehicles] = await Promise.all([
                APIs.dropdown.getAll('Drivers'),
                APIs.dropdown.getAll('Vehicles'),
            ]);

            setDrivers(drivers);
            setVehicles(vehicles);
        } catch (error) {
            console.error("Failed to load dropdown data", error);
        }
    };



    const handleCloseModal = () => {
        // Reset state
        setShowAssignModal(false);
        setSelectedPickupId(null);
        setSelectedDriverId('');
        setSelectedVehicleId('');
    };

    useEffect(() => {
        const fetchPickups = async () => {
            try {
                const filter: PickupDetailGeneralCardGridFilter = {
                    driverId: 0,
                    supplierId: 0
                };

                const response: PickupDetailGeneralCardGridDTO[] = await APIs.scheduledTasks.getGeneralPickUpCards(filter);
                // console.log('API Response:', response);

                setPickups(response);

                // Today's date in YYYY-MM-DD
                const today = new Date().toISOString().split('T')[0];

                // 1. Pickups scheduled for today
                const todayList = response.filter((item) => {
                    const pickupDate = item.requestedPickupDate instanceof Date
                        ? item.requestedPickupDate.toISOString().split('T')[0]
                        : new Date(item.requestedPickupDate).toISOString().split('T')[0];

                    return pickupDate === today;
                });
                setTodayPickedDriverList(todayList);

                // 2. Pickups with driver assigned
                const pickedDriverList = response.filter(
                    (item) => item.driverId !== undefined && item.driverId > 0
                );
                setpickedForDriverList(pickedDriverList);

                // 3. Pickups without driver assigned
                const unassignedDriverList = response.filter(
                    (item) => !item.driverId || item.driverId === 0
                );
                setPickedDriverNotAssignList(unassignedDriverList);

                // 4. Pending driver list
                const pendingDriverList = response.filter(
                    (item) => item.pickupStatusId === 1
                );
                setPindingDriverList(pendingDriverList);



            } catch (err) {
                console.error('Error fetching pickups:', err);
                setError('Failed to fetch pickup cards');
            } finally {
                setLoading(false);
            }
        };

        fetchPickups();
    }, []);

    const pickupColumns = [
        { key: 'action', label: 'Action', className: 'text-center', width: '90px' },
        // { key: 'assign', label: 'Assign', className: 'text-center', width: '90px' },
        // { key: 'pickupId', label: 'Pickup ID', className: 'ps-4', width: '100px' },
        { key: 'pickupNumber', label: 'Pickup Number', width: '150px' },
        { key: 'requestedPickupDate', label: 'Requested Pickup Date', width: '200px' },
        { key: 'requestedTimeSlot', label: 'Time Slot', width: '120px' },
        { key: 'contactName', label: 'Contact Name', width: '150px' },
        { key: 'contactNumber', label: 'Contact Number', width: '170px' },
        // { key: 'overallInstructionsForDriver', label: 'Instructions', width: '150px' },
        // { key: 'pickupTypeId', label: 'Pickup Type ID', width: '120px' },
        { key: 'pickupType', label: 'Pickup Type', width: '120px' },
        // { key: 'pickupStatusId', label: 'Status ID', width: '100px' },
        { key: 'pickupStatus', label: 'Status', width: '90px' },
        // { key: 'driverId', label: 'Driver ID', width: '100px' },
        { key: 'driverName', label: 'Driver Name', width: '140px' },
        // { key: 'vehicleId', label: 'Vehicle ID', width: '100px' },
        { key: 'vehicleNumber', label: 'Vehicle Number', width: '150px' },
        { key: 'address', label: 'Address', width: '100px' },
        { key: 'actualPickupTimestamp', label: 'Actual Pickup Time', width: '180px' },
        { key: 'actualDeliveryTimestamp', label: 'Actual Delivery Time', width: '200px' }
    ];

    // const pickedDriverNotAssignList = [
    //     {
    //         pickupId: 1,
    //         pickupNumber: "PU12345",
    //         requestedTimeSlot: "31-2-2025",
    //         contactNo: "9876543210",
    //         pickupType: "Standard",
    //         pickupStatus: "Pending"
    //     },
    //     {
    //         pickupId: 2,
    //         pickupNumber: "PU67890",
    //         requestedTimeSlot: "01:00 PM - 03:00 PM",
    //         contactNo: "9123456780",
    //         pickupType: "Express",
    //         pickupStatus: "Completed"
    //     }
    // ];

    const handleConfirmAssign = async () => {
        const payload = {
            pickupId: selectedPickupId, // make sure you have this in your state
            driverId: 123,              // replace with actual selected driver
            assignedBy: 'admin',        // or get from user context
        };

        try {
            const response = await fetch('/api/assign-driver', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) throw new Error('Failed to assign');

            const data = await response.json();
            console.log('Assigned successfully:', data);
            // Optionally close modal or show success toast here
        } catch (error) {
            console.error('Error assigning:', error);
            // Optionally show error toast here
        }
    };

    useEffect(() => {
        const menus = localStorage.getItem('menus');

        if (menus) {
            try {
                const parsedMenus = JSON.parse(menus);
                console.log('parsedMenus', parsedMenus);
                setRoleUserId(parsedMenus?.roles); // Assuming roleId is the user ID
            } catch (error) {
                console.error('Failed to parse menus:', error);
            }
        } else {
            console.warn('No menus found in localStorage');
        }
    }, []);

    const handleAssign = async () => {
        try {
            // console.log("selectedVehicleId", selectedDriverId + " " + selectedVehicleId);

            const response = await APIs.pickup.updateDriver({
                pickupId: selectedPickupId!,
                driverId: parseInt(selectedDriverId),
                vehicleId: parseInt(selectedVehicleId),
            });

            // Reset state
            setSelectedPickupId(null);
            setSelectedDriverId('');
            setSelectedVehicleId('');

            // console.log('Assignment successful:', response);

            handleCloseModal();
            window.location.reload();
            // Show toast or trigger reload if needed
        } catch (error) {
            console.error('Error assigning driver:', error);
            // Show error message to user
        }
    };

    const formatDateTime = (
        timestamp: string | Date | null | undefined,
        locale: string = 'en-GB',
        options: Intl.DateTimeFormatOptions = {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        }
    ): string => {
        if (!timestamp) return '-';

        const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;

        if (isNaN(date.getTime())) return '-';

        return date.toLocaleString(locale, options);
    };



    return (

        <div className="py-4">
            {/* <Row className="justify-content-center">
                <Col> */}
            {/* Header Section */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h4 className="fw-bold mb-2">
                        <PersonFill className="text-dark me-2" size={32} />
                        PickUP Management
                    </h4>
                    <p className="text-muted mb-0">Manage your fleet supplier and their information</p>
                </div>
            </div>

            {/* Cards Row */}

            <Row className="mb-2">
                {/* Driver Not Assigned */}
                {(roleUserId! && roleUserId == 1 &&
                    <Col md={6} className='mb-3'>
                        {/* Unassigned Pickups Card */}
                        <Card className="border-1 shadow-sm driver-table-card h-100">
                            <Card.Header className="bg-white border-bottom-0">
                                <div className="d-flex justify-content-between align-items-center">
                                    <h5 className="mb-0 fw-semibold">Driver Not Assigned</h5>
                                </div>
                            </Card.Header>

                            <Card.Body className="p-0">
                                <div className="table-responsive" style={{ overflowX: 'auto', maxHeight: "220px", width: 'auto' }}>
                                    <Table hover className="mb-0 driver-table" style={{ minWidth: '100%' }}>
                                        <thead className='sticky'>
                                            <tr>
                                                <th style={{ width: '100px', minWidth: '100px' }} className="pe-2">Action</th>
                                                <th style={{ width: '100px', minWidth: '100px' }} className="pe-2">Assign</th>
                                                <th style={{ width: '150px', minWidth: '150px' }} className="ps-2">Pickup Number</th>
                                                <th style={{ width: '120px', minWidth: '120px' }} className="pe-2">Time Slot</th>
                                                <th style={{ width: '120px', minWidth: '120px' }} className="pe-2">Contact No</th>
                                                <th style={{ width: '120px', minWidth: '120px' }} className="pe-2">Pick Type</th>
                                                <th style={{ width: '120px', minWidth: '120px' }} className="pe-2">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {loading ? (

                                                <tr>
                                                    <td colSpan={15} className="text-center py-2">
                                                        <Spinner animation="border" variant="primary" />
                                                    </td>
                                                </tr>
                                            ) : error ? (
                                                <tr>
                                                    <td colSpan={15} className="text-center py-2 text-danger">
                                                        {error}
                                                    </td>
                                                </tr>
                                            ) : pickedDriverNotAssignList.length > 0 ? (
                                                pickedDriverNotAssignList.map((pickup) => (
                                                    <tr key={pickup.pickupId}>
                                                        <td>
                                                            <Link to={`/scheduledtasks/details/${pickup.pickupId}`}>
                                                                <span className="badge text-bg-info" title="Details">Info</span>
                                                            </Link>
                                                        </td>
                                                        <td>
                                                            <span
                                                                className="badge text-bg-info"
                                                                role="button"
                                                                title="Assign"
                                                                // onClick={() =>
                                                                //     pickup.pickupId !== undefined &&
                                                                //     pickup.pickupNumber !== undefined &&
                                                                //     handleAssignClick(pickup.pickupId, pickup.pickupNumber)
                                                                // }
                                                                onClick={() => handleAssignClick(pickup)}

                                                            >
                                                                Assign
                                                            </span>
                                                        </td>


                                                        <td>{pickup.pickupNumber || '-'}</td>
                                                        <td>{pickup.requestedTimeSlot || '-'}</td>
                                                        <td>{pickup.contactNumber}</td>
                                                        <td>{pickup.pickupType || '-'}</td>
                                                        <td>
                                                            <Badge
                                                                bg={pickup.pickupStatus === 'Pending' ? 'warning' : 'success'}
                                                                className="status-badge"
                                                            >
                                                                {pickup.pickupStatus}
                                                            </Badge>
                                                        </td>                                                                                                                   </tr>
                                                ))
                                            ) : (

                                                <tr>
                                                    <td colSpan={15} className="text-center py-2">
                                                        <div className="empty-state">
                                                            <Truck size={48} className="text-muted mb-3 opacity-50" />
                                                            <h5 className="text-muted mb-2">No Pickups Today</h5>
                                                            <p className="text-muted mb-4">There are no pickups scheduled for today</p>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>

                                    </Table>
                                </div>
                            </Card.Body>
                        </Card>

                    </Col>
                )}

                {/* Today Pickups */}
                <Col md={6} className='mb-3'>
                    <Card className="border-1 shadow-sm driver-table-card h-100 mb-4">
                        <Card.Header className="bg-white border-bottom-0 py-3 px-4">
                            <div className="d-flex justify-content-between align-items-center">
                                <h5 className="mb-0 fw-semibold">Today Pickups</h5>
                            </div>
                        </Card.Header>

                        <Card.Body className="p-0">
                            <div className="table-responsive" style={{ overflowX: 'auto', maxHeight: "220px", width: 'auto' }}>
                                <Table hover className="mb-0 driver-table" style={{ minWidth: '100%' }}>
                                    <thead className='sticky'>
                                        <tr>
                                            <th style={{ width: '120px', minWidth: '100px' }} className="pe-2">Action</th>
                                            {/* <th style={{ width: '120px', minWidth: '100px' }} className="pe-2">Assign</th> */}
                                            <th style={{ width: '150px', minWidth: '150px' }} className="ps-2">Pickup Number</th>
                                            <th style={{ width: '120px', minWidth: '120px' }} >Pick Type</th>
                                            <th style={{ width: '120px', minWidth: '120px' }}>Status</th>
                                            <th style={{ width: '120px', minWidth: '120px' }}>Driver Name</th>

                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loading ? (
                                            <tr>
                                                <td colSpan={15} className="text-center py-2">
                                                    <Spinner animation="border" variant="primary" />
                                                </td>
                                            </tr>
                                        ) : error ? (
                                            <tr>
                                                <td colSpan={15} className="text-center py-2 text-danger">
                                                    {error}
                                                </td>
                                            </tr>
                                        ) : todayPickedDriverList.length > 0 ? (
                                            todayPickedDriverList.map((pickup) => (
                                                <tr key={pickup.pickupId}>
                                                    <td>
                                                        <Link to={`/scheduledtasks/details/${pickup.pickupId}`}>
                                                            <span className="badge text-bg-info" title="Details">Info</span>
                                                        </Link>
                                                    </td>
                                                    {/* <td>
                                                                <span
                                                                    className="badge text-bg-info"
                                                                    role="button"
                                                                    title="Assign"
                                                                    onClick={() => handleAssignClick(pickup)}

                                                                >
                                                                    Assign
                                                                </span>
                                                            </td> */}

                                                    <td>{pickup.pickupNumber || '-'}</td>
                                                    <td>{pickup.pickupType || '-'}</td>


                                                    <td>
                                                        <Badge
                                                            bg={pickup.pickupStatus === 'Pending' ? 'warning' : 'success'}
                                                            className="status-badge"

                                                        >
                                                            {pickup.pickupStatus}
                                                        </Badge>
                                                    </td>
                                                    <td>{pickup.driverName || 'Not Assigned'}</td>
                                                </tr>

                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={15} className="text-center py-2">
                                                    <div className="empty-state">
                                                        <Truck size={48} className="text-muted mb-3 opacity-50" />
                                                        <h5 className="text-muted mb-2">No Pickups Today</h5>
                                                        <p className="text-muted mb-4">There are no pickups scheduled for today</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>

                                </Table>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                {/* Pending Pickups */}
                {(roleUserId! && (roleUserId == 3)) &&
                    <Col md={6} className='mb-3'>
                        {/* All */}
                        <Card className="border-1 shadow-sm driver-table-card h-100 mb-4">
                            <Card.Header className="bg-white border-bottom-0 py-3 px-4">
                                <div className="d-flex justify-content-between align-items-center">
                                    <h5 className="mb-0 fw-semibold">Pending</h5>
                                </div>
                            </Card.Header>

                            <Card.Body className="p-0">
                                <div className="table-responsive" style={{ overflowX: 'auto', maxHeight: "220px", width: 'auto' }}>
                                    <Table hover className="mb-0 driver-table" style={{ minWidth: '1000px' }}>
                                        <thead className='sticky'>
                                            <tr>
                                                {pickupColumns.map(column => (
                                                    <th key={column.key} className={column.className} style={{ width: column.width, minWidth: column.width }}>
                                                        {column.label}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {loading ? (
                                                <tr>
                                                    <td colSpan={15} className="text-center py-2">
                                                        <Spinner animation="border" variant="primary" />
                                                    </td>
                                                </tr>
                                            ) : error ? (
                                                <tr>
                                                    <td colSpan={15} className="text-center py-2 text-danger">
                                                        {error}
                                                    </td>
                                                </tr>
                                            ) : pendingDriverList.length > 0 ? (
                                                pendingDriverList.map((pickup) => (
                                                    <tr key={pickup.pickupId}>
                                                        <td>
                                                            <Link to={`/scheduledtasks/details/${pickup.pickupId}`}>
                                                                <span className="badge text-bg-info" title="Details">Info</span>
                                                            </Link>

                                                        </td>

                                                        <td>{pickup.pickupNumber || '-'}</td>
                                                        <td>
                                                            {pickup.requestedPickupDate
                                                                ? new Date(pickup.requestedPickupDate).toLocaleDateString('en-GB')
                                                                : '-'}
                                                        </td>

                                                        <td>{pickup.requestedTimeSlot}</td>
                                                        <td>{pickup.contactName}</td>
                                                        <td>{pickup.contactNumber}</td>
                                                        <td>{pickup.pickupType || '-'}</td>

                                                        <td>
                                                            <Badge
                                                                bg={pickup.pickupStatus === 'Pending' ? 'warning' : 'success'}
                                                                className="status-badge"
                                                            >
                                                                {pickup.pickupStatus}
                                                            </Badge>
                                                        </td>
                                                        <td>{pickup.driverName || 'Not Assigned'}</td>
                                                        {/* <td>{pickup.driverId || '-'}</td>
                                                                <td>{pickup.vehicleId || '-'}</td> */}
                                                        <td>{pickup.vehicleNumber || '-'}</td>
                                                        <td>{pickup.address || '-'}</td>
                                                        <td>{formatDateTime(pickup.actualPickupTimestamp) || '-'}</td>
                                                        <td>{formatDateTime(pickup.actualDeliveryTimestamp) || '-'}</td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={15} className="text-center py-2">
                                                        <div className="empty-state">
                                                            <Truck size={48} className="text-muted mb-3 opacity-50" />
                                                            <h5 className="text-muted mb-2">No Pickups Today</h5>
                                                            <p className="text-muted mb-4">There are no pickups scheduled for today</p>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>

                                    </Table>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                }
            </Row>

            <Row>
                {/* All Pickups */}
                {(roleUserId! && (roleUserId == 1 || roleUserId == 3)) &&
                    <Col md={6} className='mb-3'>
                        <Card className="border-1 shadow-sm driver-table-card h-100 mb-4">
                            <Card.Header className="bg-white border-bottom-0 py-3 px-4">
                                <div className="d-flex justify-content-between align-items-center">
                                    <h5 className="mb-0 fw-semibold">All Pickups</h5>
                                </div>
                            </Card.Header>

                            <Card.Body className="p-0">
                                <div className="table-responsive" style={{ overflowX: 'auto', maxHeight: "220px", width: 'auto' }}>
                                    <Table className="mb-0 driver-table">
                                        <thead className="sticky">
                                            <tr>
                                                {pickupColumns.map((column) => (
                                                    <th
                                                        key={column.key}
                                                        style={{
                                                            width: column.width,
                                                            minWidth: column.width,
                                                            padding: '8px',

                                                            // background: '#f8f9fa',
                                                            fontWeight: 600,
                                                            whiteSpace: 'nowrap',
                                                            // borderBottom: '1px solid #dee2e6',
                                                        }}
                                                    >
                                                        {column.label}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {loading ? (
                                                <tr>
                                                    <td colSpan={15} style={{ textAlign: 'center', padding: '16px' }}>
                                                        <Spinner animation="border" variant="primary" />
                                                    </td>
                                                </tr>
                                            ) : error ? (
                                                <tr>
                                                    <td colSpan={15} style={{ textAlign: 'center', padding: '16px', color: 'red' }}>
                                                        {error}
                                                    </td>
                                                </tr>
                                            ) : pickups.length > 0 ? (
                                                pickups.map((pickup) => (
                                                    <tr key={pickup.pickupId}>
                                                        <td>
                                                            <Link to={`/scheduledtasks/details/${pickup.pickupId}`}>
                                                                <span className="badge text-bg-info" title="Details">Info</span>
                                                            </Link>
                                                        </td>
                                                        {/* <td>
                                                                <span
                                                                    className="badge bg-primary text-white"
                                                                    role="button"
                                                                    title="Assign"
                                                                    onClick={() => handleAssignClick(pickup)}

                                                                >
                                                                    Assign
                                                                </span>
                                                            </td> */}
                                                        <td>{pickup.pickupNumber || '-'}</td>
                                                        <td>
                                                            {pickup.requestedPickupDate
                                                                ? new Date(pickup.requestedPickupDate).toLocaleDateString('en-GB')
                                                                : '-'}
                                                        </td>
                                                        <td>{pickup.requestedTimeSlot || '-'}</td>
                                                        <td>{pickup.contactName || '-'}</td>
                                                        <td>{pickup.contactNumber || '-'}</td>
                                                        <td>{pickup.pickupType || '-'}</td>
                                                        <td>
                                                            <span
                                                                className={`badge bg-${pickup.pickupStatus === 'Pending' ? 'warning' : 'success'} text-dark`}
                                                            >
                                                                {pickup.pickupStatus}
                                                            </span>
                                                        </td>
                                                        <td>{pickup.driverName || 'Not Assigned'}</td>
                                                        <td>{pickup.vehicleNumber || '-'}</td>
                                                        <td>{pickup.address || '-'}</td>
                                                        <td>{formatDateTime(pickup.actualPickupTimestamp) || '-'}</td>
                                                        <td>{formatDateTime(pickup.actualDeliveryTimestamp) || '-'}</td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={15} style={{ textAlign: 'center', padding: '24px' }}>
                                                        <div style={{ opacity: 0.5 }}>
                                                            <Truck size={48} className="mb-3" />
                                                            <h5>No Pickups Today</h5>
                                                            <p>There are no pickups scheduled for today.</p>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </Table>
                                </div>

                            </Card.Body>
                        </Card>
                    </Col>
                }
                {/* Pending Pickups */}
                {(roleUserId! && (roleUserId == 1)) &&
                    <Col md={6} className='mb-3'>
                        {/* All */}
                        <Card className="border-1 shadow-sm driver-table-card h-100 mb-4">
                            <Card.Header className="bg-white border-bottom-0 py-3 px-4">
                                <div className="d-flex justify-content-between align-items-center">
                                    <h5 className="mb-0 fw-semibold">Pending</h5>
                                </div>
                            </Card.Header>

                            <Card.Body className="p-0">
                                <div className="table-responsive" style={{ overflowX: 'auto', maxHeight: "220px", width: 'auto' }}>
                                    <Table hover className="mb-0 driver-table" style={{ minWidth: '1000px' }}>
                                        <thead className='sticky'>
                                            <tr>
                                                {pickupColumns.map(column => (
                                                    <th key={column.key} className={column.className} style={{ width: column.width, minWidth: column.width }}>
                                                        {column.label}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {loading ? (
                                                <tr>
                                                    <td colSpan={15} className="text-center py-2">
                                                        <Spinner animation="border" variant="primary" />
                                                    </td>
                                                </tr>
                                            ) : error ? (
                                                <tr>
                                                    <td colSpan={15} className="text-center py-2 text-danger">
                                                        {error}
                                                    </td>
                                                </tr>
                                            ) : pendingDriverList.length > 0 ? (
                                                pendingDriverList.map((pickup) => (
                                                    <tr key={pickup.pickupId}>
                                                        <td>
                                                            <Link to={`/scheduledtasks/details/${pickup.pickupId}`}>
                                                                <span className="badge text-bg-info" title="Details">Info</span>
                                                            </Link>
                                                        </td>

                                                        <td>{pickup.pickupNumber || '-'}</td>
                                                        <td>
                                                            {pickup.requestedPickupDate
                                                                ? new Date(pickup.requestedPickupDate).toLocaleDateString('en-GB')
                                                                : '-'}
                                                        </td>

                                                        <td>{pickup.requestedTimeSlot}</td>
                                                        <td>{pickup.contactName}</td>
                                                        <td>{pickup.contactNumber}</td>
                                                        <td>{pickup.pickupType || '-'}</td>

                                                        <td>
                                                            <Badge
                                                                bg={pickup.pickupStatus === 'Pending' ? 'warning' : 'success'}
                                                                className="status-badge"
                                                            >
                                                                {pickup.pickupStatus}
                                                            </Badge>
                                                        </td>
                                                        <td>{pickup.driverName || 'Not Assigned'}</td>
                                                        <td>{pickup.vehicleNumber || '-'}</td>
                                                        <td>{pickup.address || '-'}</td>
                                                        <td>{formatDateTime(pickup.actualPickupTimestamp) || '-'}</td>
                                                        <td>{formatDateTime(pickup.actualDeliveryTimestamp) || '-'}</td>

                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={15} className="text-center py-2">
                                                        <div className="empty-state">
                                                            <Truck size={48} className="text-muted mb-3 opacity-50" />
                                                            <h5 className="text-muted mb-2">No Pickups Today</h5>
                                                            <p className="text-muted mb-4">There are no pickups scheduled for today</p>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>

                                    </Table>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                }

            </Row>

            {/* </Col>
            </Row> */}

            <div>
                <Modal
                    show={showAssignModal}
                    onHide={handleCloseModal}
                    backdrop="static"       // <-- ADD THIS
                    keyboard={false}
                    centered
                    className="assignment-modal"
                >
                    <Modal.Header className="d-flex justify-content-between align-items-center">
                        <Modal.Title className="fw-semibold">Pickup Number - {selectedPickupNumber}</Modal.Title>
                        <Button
                            variant="light"
                            onClick={handleCloseModal}
                            className="p-1 border-0 rounded-circle"
                            style={{ width: '32px', height: '32px' }}
                        >
                            <X size={20} />
                        </Button>
                    </Modal.Header>

                    <Modal.Body className="px-4 pb-3">
                        <div className="dropdown-row mb-3">
                            {/* Driver Dropdown */}
                            <div className="dropdown-col mb-2">
                                <label htmlFor="driverDropdown" className="form-label mb-2">
                                    Driver
                                </label>
                                <select
                                    className="form-select"
                                    id="driverDropdown"
                                    value={selectedDriverId}
                                    onChange={(e) => setSelectedDriverId(e.target.value)}
                                    required
                                >
                                    <option value="">Select Driver</option>
                                    {drivers.map(driver => (
                                        <option key={driver.id} value={driver.id}>
                                            {driver.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Vehicle Dropdown */}
                            <div className="dropdown-col">
                                <label htmlFor="vehicleDropdown" className="form-label mb-2">
                                    Vehicle
                                </label>
                                <select
                                    className="form-select"
                                    id="vehicleDropdown"
                                    value={selectedVehicleId}
                                    onChange={(e) => setSelectedVehicleId(e.target.value)}
                                    required
                                >
                                    <option value="">Select Vehicle</option>
                                    {vehicles.map(vehicle => (
                                        <option key={vehicle.id} value={vehicle.id}>
                                            {vehicle.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </Modal.Body>

                    <Modal.Footer className="">
                        <Button
                            variant="primary"
                            onClick={handleAssign}
                            // className="px-4 py-2"
                            disabled={!selectedDriverId || !selectedVehicleId}
                            size="sm"
                        >
                            Assign
                        </Button>
                        <Button
                            variant="outline-secondary"
                            onClick={handleCloseModal}
                            // className="px-4 py-2"
                            size="sm"
                        >
                            Cancel
                        </Button>
                    </Modal.Footer>
                </Modal>
            </div>

        </div>

    );
};

export default PickupGeneralCardView

