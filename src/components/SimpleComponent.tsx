import React, { useEffect } from 'react';

interface SimpleComponentProps {
  message: string;
}

const SimpleComponent: React.FC<SimpleComponentProps> = ({ message }) => {
  useEffect(() => {
    // This code runs when the component mounts
    console.log(`Component mounted with message: ${message}`);

    // This is the cleanup function, which runs when the component unmounts
    return () => {
      console.log(`Component unmounted: ${message}`);
    };
  }, [message]); // The effect re-runs if 'message' changes

  return (
    <div>
      <h1>Simple React Component</h1>
      <p>{message}</p>
    </div>
  );
};

export default SimpleComponent;
