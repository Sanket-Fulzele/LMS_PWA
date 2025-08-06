
import React, { useContext, useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthContext, useAuth } from '../context/AuthContext';

interface RoleProtectedRouteProps {
  allowedRoles?: number[];
}

const ProtectedRoute = ({ allowedRoles }: RoleProtectedRouteProps) => {
  const authContext = useAuth();
  const location = useLocation();
  const { user, isAuthenticated, loadingUser, autoLogin } = authContext ?? {};

  useEffect(() => {
    if (!isAuthenticated && !loadingUser) {
      autoLogin(location.pathname);
    }
  }, [isAuthenticated, loadingUser]);

  if (!authContext) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (loadingUser) {
    return <div>Loading user...</div>; // Or show a spinner
  }
  // console.log("unauthorized page", user)
  
  if (!user) {
    // Redirect to unauthorized page if not logged in
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  else if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  else if(allowedRoles && user.roles && !allowedRoles.some(role => user.roles?.includes(role))) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;

// import { useContext, useEffect, useState } from "react";
// import { Navigate, Outlet, useLocation } from "react-router-dom";
// import { AuthContext } from "../context/AuthContext";

// interface RoleProtectedRouteProps {
//   allowedRoles?: number[];
// }

// const ProtectedRoute = ({ allowedRoles }: RoleProtectedRouteProps) => {
//   const location = useLocation();
//   const auth = useContext(AuthContext);
//   const [checkingAuth, setCheckingAuth] = useState(true);
 
//   // useEffect(() => {
//   //   if (auth?.user !== undefined) {
//   //     setCheckingAuth(false);
//   //   }
//   // }, [auth?.user]);

//   // console.log("ProtectedRoute.user", auth, checkingAuth);

//   // if (checkingAuth || auth?.user?.loadingUser) {
//   //   return <div>Loading...</div>; // Show loading until user is checked
//   // }

//   // if (!auth?.isAuthenticated) {
//   //   return <Navigate to="/login" state={{ from: location.pathname }} replace />;
//   // }

//   // if (!auth.user) {
//   //   return <Navigate to="/unauthorized" replace />; // Redirect to unauthorized page
//   // }

//   // if (allowedRoles && auth.user.roles && !allowedRoles.some(role => auth.user.roles.includes(role))) {
//   //   return <Navigate to="/unauthorized" replace />;
//   // }

//   // return <Outlet />;
// };

// export default ProtectedRoute;
