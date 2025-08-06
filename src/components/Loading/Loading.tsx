// LoadingComponent.tsx
import React from 'react';
import "./loading.css";

interface LoadingComponentProps {
  loading: boolean;
  size?: 'small' | 'medium' | 'large';
  color?: string;
}

const LoadingComponent: React.FC<LoadingComponentProps> = ({ 
  loading, 
  size = 'medium',
  color = '#4285f4'
}) => {
  if (!loading) return null;

  const sizeMap = {
    small: 32,
    medium: 64,
    large: 96
  };

  const spinnerSize = sizeMap[size];

  const overlayStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    backdropFilter: 'blur(2px)',
  };

  const spinnerStyle: React.CSSProperties = {
    width: `${spinnerSize}px`,
    height: `${spinnerSize}px`,
    borderRadius: '50%',
    position: 'relative',
  };

  const spinnerSegmentStyle = (angle: number, delay: number): React.CSSProperties => ({
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: '50%',
    border: `${spinnerSize / 16}px solid transparent`,
    borderTopColor: color,
    animation: `spin 1.5s cubic-bezier(0.5, 0, 0.5, 1) infinite`,
    animationDelay: `${delay * -0.15}s`,
    transform: `rotate(${angle}deg)`,
  });

  return (
    <div style={overlayStyle}>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      <div style={spinnerStyle}>
        <div style={spinnerSegmentStyle(0, 0)}></div>
        <div style={spinnerSegmentStyle(45, 0.1)}></div>
        <div style={spinnerSegmentStyle(90, 0.2)}></div>
        <div style={spinnerSegmentStyle(135, 0.3)}></div>
        <div style={spinnerSegmentStyle(180, 0.4)}></div>
        <div style={spinnerSegmentStyle(225, 0.5)}></div>
        <div style={spinnerSegmentStyle(270, 0.6)}></div>
        <div style={spinnerSegmentStyle(315, 0.7)}></div>
      </div>
    </div>
  );
};

export default LoadingComponent;