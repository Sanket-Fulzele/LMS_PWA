import React, { useState, useEffect } from 'react';
import { Card, Button, ButtonGroup } from 'react-bootstrap';
import {
  GraphUp,
  People,
  Globe,
  Clock,
  Calendar,
  Calendar2Week,
} from 'react-bootstrap-icons';

// Define allowed time ranges
type TimeRange = 'week' | 'month' | 'year';

type AnalyticsData = {
  visits: { name: string; visits: number; pageViews: number }[];
  conversions: { name: string; conversions: number; bounceRate: number }[];
  sources: { name: string; value: number }[];
  topPages: { page: string; visits: number; conversion: number }[];
  metrics: {
    visits: number;
    users: number;
    conversions: number;
    bounceRate: number;
  };
};

const sampleData: Record<TimeRange, AnalyticsData> = {
  week: {
    visits: [
      { name: 'Mon', visits: 1000, pageViews: 1600 },
      { name: 'Tue', visits: 1200, pageViews: 1800 },
      { name: 'Wed', visits: 900, pageViews: 1400 },
      { name: 'Thu', visits: 1100, pageViews: 1500 },
      { name: 'Fri', visits: 1300, pageViews: 1900 },
      { name: 'Sat', visits: 800, pageViews: 1200 },
      { name: 'Sun', visits: 700, pageViews: 1100 },
    ],
    conversions: [],
    sources: [],
    topPages: [],
    metrics: {
      visits: 7000,
      users: 4000,
      conversions: 550,
      bounceRate: 18,
    },
  },
  month: {
    visits: [],
    conversions: [],
    sources: [],
    topPages: [],
    metrics: {
      visits: 30000,
      users: 18000,
      conversions: 2200,
      bounceRate: 16,
    },
  },
  year: {
    visits: [],
    conversions: [],
    sources: [],
    topPages: [],
    metrics: {
      visits: 350000,
      users: 210000,
      conversions: 25000,
      bounceRate: 15,
    },
  },
};

const AnalyticsDashboard: React.FC = () => {
  const [timeRange, setTimeRange] = useState<TimeRange>('week');
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>(
    sampleData['week']
  );

  useEffect(() => {
    setAnalyticsData(sampleData[timeRange]);
  }, [timeRange]);

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          <GraphUp className="me-2" /> Analytics Dashboard
        </h2>
        <ButtonGroup>
          <Button
            variant={timeRange === 'week' ? 'primary' : 'outline-primary'}
            onClick={() => setTimeRange('week')}
          >
            <Calendar2Week className="me-1" /> Week
          </Button>
          <Button
            variant={timeRange === 'month' ? 'primary' : 'outline-primary'}
            onClick={() => setTimeRange('month')}
          >
            <Calendar className="me-1" /> Month
          </Button>
          <Button
            variant={timeRange === 'year' ? 'primary' : 'outline-primary'}
            onClick={() => setTimeRange('year')}
          >
            <Clock className="me-1" /> Year
          </Button>
        </ButtonGroup>
      </div>

      <div className="row">
        <div className="col-md-3">
          <Card bg="light" className="mb-3 shadow-sm">
            <Card.Body>
              <h5>
                <People className="me-2 text-primary" />
                Users
              </h5>
              <h4>{analyticsData.metrics.users}</h4>
            </Card.Body>
          </Card>
        </div>
        <div className="col-md-3">
          <Card bg="light" className="mb-3 shadow-sm">
            <Card.Body>
              <h5>
                <GraphUp className="me-2 text-success" />
                Visits
              </h5>
              <h4>{analyticsData.metrics.visits}</h4>
            </Card.Body>
          </Card>
        </div>
        <div className="col-md-3">
          <Card bg="light" className="mb-3 shadow-sm">
            <Card.Body>
              <h5>
                <Globe className="me-2 text-info" />
                Conversions
              </h5>
              <h4>{analyticsData.metrics.conversions}</h4>
            </Card.Body>
          </Card>
        </div>
        <div className="col-md-3">
          <Card bg="light" className="mb-3 shadow-sm">
            <Card.Body>
              <h5>
                <Clock className="me-2 text-danger" />
                Bounce Rate
              </h5>
              <h4>{analyticsData.metrics.bounceRate}%</h4>
            </Card.Body>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
