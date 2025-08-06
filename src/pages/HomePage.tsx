import React from 'react';
import { Card, Container, Row, Col, Button } from 'react-bootstrap';
import { Truck, People, PersonBadge, Gear, PersonLinesFill, LightningCharge, GraphUp, ShieldLock } from 'react-bootstrap-icons';
import './HomePage.css';
import PickupGeneralCardView from './PickupGeneralCard/PickupGeneralCardView';

const HomePage: React.FC = () => {
  const features = [
    {
      icon: <People size={48} />,
      title: "User Management",
      description: "Manage system users and permissions with granular control",
      path: "/users",
      accent: "primary"
    },
    {
      icon: <PersonBadge size={48} />,
      title: "Role Management",
      description: "Configure detailed roles and hierarchical access levels",
      path: "/roles",
      accent: "success"
    },
    {
      icon: <PersonLinesFill size={48} />,
      title: "User Roles",
      description: "Efficiently assign and manage roles across your organization",
      path: "/user-roles",
      accent: "info"
    },
    {
      icon: <Truck size={48} />,
      title: "Vehicle Fleet",
      description: "Optimize your transportation assets with real-time tracking",
      path: "/vehicles",
      accent: "warning"
    },
    {
      icon: <Gear size={48} />,
      title: "Driver Management",
      description: "Centralized driver profiles with performance analytics",
      path: "/drivers",
      accent: "danger"
    },
    {
      icon: <ShieldLock size={48} />,
      title: "Security Center",
      description: "Monitor and enhance your system security settings",
      path: "/settings",
      accent: "dark"
    },
  ];

  // const stats = [
  //   { value: "12,458", label: "Active Users", icon: <People size={24} />, trend: "up" },
  //   { value: "3,287", label: "Vehicles Tracked", icon: <Truck size={24} />, trend: "up" },
  //   { value: "98.7%", label: "System Uptime", icon: <LightningCharge size={24} />, trend: "up" },
  //   { value: "24.5%", label: "Efficiency Gain", icon: <GraphUp size={24} />, trend: "up" },
  // ];

  return (
    <div className="homepage-container">
      {/* Stats Overview */}
      {/* 
      <Container className="stats-section">
        <Row className="g-4 mt-0 mb-5 justify-content-center">
          {stats.map((stat, index) => (
            <Col key={index} xl={3} lg={3} md={6} sm={6} xs={6}>
              <div className={`stat-card stat-${stat.trend} p-4 rounded-3 shadow-sm h-100`}>
                <div className="stat-icon-wrapper">
                  {React.cloneElement(stat.icon, { className: `stat-icon` })}
                  {stat.trend === "up" && <span className="trend-indicator">↑</span>}
                </div>
                <div className="stat-content">
                  <h3 className="stat-value mb-1">{stat.value}</h3>
                  <p className="stat-label mb-0">{stat.label}</p>
                </div>
              </div>
            </Col>
          ))}
        </Row>
      </Container>  */}

      {/* Pickup Cards Section */}
      <Container fluid className="px-0">
        <PickupGeneralCardView />
      </Container>

      {/* Feature Cards */}
      <Container className="features-section my-1">
        <h2 className="section-title text-center mb-5">Management Modules</h2>
        <Row className="g-4 justify-content-center">
          {features.map((feature, index) => (
            <Col key={index} xl={4} lg={4} md={6} sm={12} className="d-flex">
              <Card
                className={`feature-card feature-${feature.accent} shadow-sm border-0 flex-grow-1 h-100`}
              >
                <Card.Body className="text-center p-2 d-flex flex-column">
                  <div className={`icon-wrapper bg-${feature.accent} bg-opacity-10 rounded-circle p-1 mb-3 mx-auto`}>
                    {React.cloneElement(feature.icon, { className: `text-${feature.accent}` })}
                  </div>
                  <Card.Title className="feature-title fw-bold mb-3">{feature.title}</Card.Title>
                  <Card.Text className="feature-description text-muted mb-4 flex-grow-1">
                    {feature.description}
                  </Card.Text>
                  <Button
                    variant={feature.accent === 'dark' ? 'outline-dark' : `outline-${feature.accent}`}
                    href={feature.path}
                    className={`feature-button rounded-pill px-4 align-self-center mt-auto fw-semibold`}
                  >
                    Access Module
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      {/* CTA Section */}
      <section className="cta-section container">
        <Container>
          <div className="cta-content text-center p-4 p-lg-5 rounded-4">
            <h3 className="cta-title mb-4">Need Help Getting Started?</h3>
            <p className="cta-text mb-4">
              Our team is ready to help you maximize the platform's potential and streamline your operations
            </p>
            <div className="cta-buttons d-flex justify-content-center gap-3 flex-wrap">
              <Button variant="light" size="lg" className="cta-button rounded-pill px-4 py-2 fw-semibold">
                View Documentation
              </Button>
              <Button variant="outline-light" size="lg" className="cta-button rounded-pill px-4 py-2">
                Contact Support
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
};

export default HomePage;