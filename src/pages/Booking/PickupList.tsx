// pages/PickupList.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { APIs } from '../../services/HttpService';
import { IPickupDetailDTO } from '../../interfaces/bookItem';

const PickupList: React.FC = () => {
  const [pickups, setPickups] = useState<IPickupDetailDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const rawData = await APIs.pickup.getAll();

        // 🔹 Transform raw API response to match IPickupDetailDTO
        const formattedData: IPickupDetailDTO[] = rawData.map((p: any) => ({
          ...p,
          supplierName: p.supplier?.supplierName ?? "Unknown Supplier",
          driverName: p.assigneDriver?.driverName ?? null,
          vehicleNumber: p.assigneVehicle?.vehicleNumber ?? null,
          statusName: p.pickupStatusId === 1 ? "Scheduled" : "Pending",
          scheduledDate: p.requestedPickupDate // use API field directly
        }));

        setPickups(formattedData);
      } catch (error) {
        console.error("Failed to load pickups", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-success';
      case 'in progress':
        return 'bg-primary';
      case 'scheduled':
        return 'bg-info';
      case 'cancelled':
        return 'bg-danger';
      case 'pending':
        return 'bg-warning text-dark';
      default:
        return 'bg-secondary';
    }
  };

  return (
    <div className="container py-4">
      <div className="card border-0 shadow-lg">
        <div className="card-header bg-light text-dark py-3">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h3 mb-0">Pickup Management</h1>
              <p className="mb-0 opacity-75">View and manage all scheduled pickups</p>
            </div>
            <Link to="/booking/PickupCreatePage" className="btn btn-light d-flex align-items-center">
              Schedule Pickup
            </Link>
          </div>
        </div>

        <div className="card-body p-4">
          {loading ? (
            <div className="d-flex justify-content-center align-items-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <span className="ms-3">Loading pickups...</span>
            </div>
          ) : pickups.length === 0 ? (
            <div className="text-center py-5">
              <h4 className="mb-2">No Pickups Scheduled</h4>
              <p className="text-muted mb-4">Get started by scheduling your first pickup</p>
              <Link to="/booking/PickupCreatePage" className="btn btn-primary">
                Schedule Pickup
              </Link>
            </div>
          ) : (
            <div className="table-responsive sticky" style={{ maxHeight: '500px', overflowY: 'auto' }}>
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th className="ps-4">#ID</th>
                    <th>Supplier</th>
                    <th>Scheduled</th>
                    <th>Driver</th>
                    <th>Vehicle</th>
                    <th>Status</th>
                    <th className="text-end pe-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pickups.map(p => (
                    <tr key={p.pickupId} className="border-top border-light">
                      <td className="fw-bold ps-4">{p.pickupId}</td>
                      <td>{p.supplier?.supplierName}</td>
                      <td>
                        <div className="d-flex flex-column">
                          <span className="fw-medium">
                            {p.requestedPickupDate
                              ? new Date(p.requestedPickupDate).toLocaleDateString()
                              : "-"}
                          </span>
                          <small className="text-muted">
                            {p.requestedTimeSlot || "N/A"}
                          </small>
                        </div>
                      </td>
                      <td>{p.assigneDriver?.driverName || <span className="text-muted">Unassigned</span>}</td>
                      <td>{p.assigneVehicle?.vehicleNumber || <span className="text-muted">-</span>}</td>
                      <td>
                        <span className={`badge ${getStatusBadge(p.statusName)} rounded-pill py-2 px-3`}>
                          {p.statusName}
                        </span>
                      </td>
                      <td className="text-end pe-4">
                        <Link
                          to={`/scheduledtasks/details/${p.pickupId}`}
                          className="badge text-bg-info py-2 px-3 rounded-pill text-decoration-none" title="Details"
                        >
                          Info
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PickupList;
