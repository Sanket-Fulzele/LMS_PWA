import React from 'react';
import { Table, Card, Badge } from 'react-bootstrap';
import { ClockHistory, PersonCircle, BoxArrowInRight, BoxArrowRight } from 'react-bootstrap-icons';

type Activity = {
  id: number;
  user: string;
  action: string;
  timestamp: string;
  status: 'success' | 'warning' | 'error';
};

const activityData: Activity[] = [
  { id: 1, user: 'Admin', action: 'Logged in', timestamp: '2025-07-24 09:30:15', status: 'success' },
  { id: 2, user: 'John', action: 'Viewed Dashboard', timestamp: '2025-07-24 09:35:42', status: 'success' },
  { id: 3, user: 'Admin', action: 'Modified User Roles', timestamp: '2025-07-24 09:45:18', status: 'warning' },
  { id: 4, user: 'Rohit', action: 'Logged out', timestamp: '2025-07-24 10:00:05', status: 'success' },
  { id: 5, user: 'Jane', action: 'Failed Login Attempt', timestamp: '2025-07-24 10:10:23', status: 'error' },
];

const getStatusBadge = (status: Activity['status']) => {
  switch (status) {
    case 'success':
      return <Badge bg="success">Success</Badge>;
    case 'warning':
      return <Badge bg="warning" text="dark">Warning</Badge>;
    case 'error':
      return <Badge bg="danger">Error</Badge>;
    default:
      return <Badge bg="secondary">Unknown</Badge>;
  }
};

const getActionIcon = (action: string) => {
  if (action.toLowerCase().includes('login')) return <BoxArrowInRight className="me-2 text-success" />;
  if (action.toLowerCase().includes('logout')) return <BoxArrowRight className="me-2 text-secondary" />;
  if (action.toLowerCase().includes('modify')) return <PersonCircle className="me-2 text-warning" />;
  return <ClockHistory className="me-2 text-primary" />;
};

const ActivityLog: React.FC = () => {
  return (
    <div className="container mt-4">
      <Card className="shadow-sm">
        <Card.Header className="bg-primary text-white">
          <h5 className="mb-0">
            <ClockHistory className="me-2" />
            Activity Log
          </h5>
        </Card.Header>
        <Card.Body>
          <Table responsive hover bordered>
            <thead className="table-light">
              <tr>
                <th>#</th>
                <th>User</th>
                <th>Action</th>
                <th>Timestamp</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {activityData.map((log) => (
                <tr key={log.id}>
                  <td>{log.id}</td>
                  <td>{log.user}</td>
                  <td>{getActionIcon(log.action)}{log.action}</td>
                  <td>{log.timestamp}</td>
                  <td>{getStatusBadge(log.status)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </div>
  );
};

export default ActivityLog;
