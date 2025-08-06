import React from 'react';
import { Link } from 'react-router-dom';
import { FiAlertTriangle, FiHome, FiMail } from 'react-icons/fi';
import './NotFoundPage.css';

const NotFoundPage = () => {
  // const handleContact = () => {
  //   window.location.href = 'mailto:support@yourdomain.com';
  // };

  return (
    <div className="nf-wrapper">
      <div className="nf-card">
        {/* Header */}
        <div className="nf-header">
          <FiAlertTriangle className="nf-icon" />
          <h1 className="nf-code">404</h1>
        </div>

        {/* Title & Message */}
        <h2 className="nf-title">Page Not Found</h2>
        <p className="nf-message">
          We couldn't find the page you were looking for. It might have been moved,
          deleted, or doesn't exist.
        </p>

        {/* Actions */}
        <div className="nf-actions">
          <Link to="/" className="nf-btn nf-primary">
            <FiHome className="nf-btn-icon" /> Go to Homepage
          </Link>

          <button type="button"
            // onClick={handleContact}
            className="nf-btn nf-secondary">
            <FiMail className="nf-btn-icon" /> Contact Support
          </button>
        </div>

        {/* Footer */}
        <div className="nf-footer">
          <p>Need help? <Link to="/help">Visit our help center</Link></p>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
