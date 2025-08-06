import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Layout & Pages
import Layout from './pages/Layout';
import HomePage from './pages/HomePage';
import NotFound from './pages/NotFoundPage';

// User Components
import UserList from './pages/User/UserList';
import UserForm from './pages/User/UserForm';
import UserView from './pages/User/UserView';
import UserEdit from './pages/User/UserEdit';

// Role Components
import RoleList from './pages/Role/RoleList';
import RoleForm from './pages/Role/RoleForm';
import RoleEdit from './pages/Role/RoleEdit';
import RoleDelete from './pages/Role/RoleDelete';

// UserRole Components
import UserRoleList from './pages/UserRole/UserRoleList';
import UserRoleForm from './pages/UserRole/UserRoleForm';
import EditUserRole from './pages/UserRole/EditUserRole';
import DeleteUserRole from './pages/UserRole/DeleteUserRole';

// Vehicle Components
import VehicleList from './pages/Vehicle/VehicleList';
import VehicleForm from './pages/Vehicle/VehicleForm';
import EditVehicle from './pages/Vehicle/VehicleEdit';
import DeleteVehicle from './pages/Vehicle/VehicleDelete';

// Driver Components
import DriverList from './pages/admin/Driver/DriverList';
import DriverForm from './pages/admin/Driver/DriverForm';
import DriverEdit from './pages/admin/Driver/DriverEdit';
import DriverDelete from './pages/admin/Driver/DriverDelete';

// Supplier Components
import SupplierList from './pages/admin/Suppliers/SupplierList';
import SupplierForm from './pages/admin/Suppliers/SupplierForm';
import SupplierEdit from './pages/admin/Suppliers/SupplierEdit';
import SupplierDelete from './pages/admin/Suppliers/SupplierDelete';

import SupplierProfilePage from './pages/Profile/SupplierProfilePage';
import ContactComponent from './pages/Contact/Contact';
import AddressComponent from './pages/Address/Address';
import AnalyticsComponent from './pages/Analytics/Analytics';
import ActivityLog from './pages/ActivityLog/ActivityLog';
import Settings from './pages/Settings/Settings';
import LoginPage from './pages/LoginPage';
import PickupList from './pages/Booking/PickupList';

import { AuthContext, AuthProvider } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import ProtectedRoute from './routes/ProtectedRoute';
import UnauthorizedPage from './pages/UnauthorizedPage';
import SimpleComponent from './components/SimpleComponent';
import InventoryItemList from './pages/Inventory/InventoryItemList';
import InventoryItemForm from './pages/Inventory/InventoryItemForm';
import InventoryItemEdit from './pages/Inventory/InventoryItemEdit';
import ScheduledTaskList from './components/ScheduledTasks/ScheduledTaskList/ScheduledTaskList';
import ScheduledTaskDetails from './components/ScheduledTasks/ScheduledTaskDetails/ScheduledTaskDetails';
import TScheduledTaskList from './components/ScheduledTasks/ScheduledTaskList/TScheduledTaskListpp';
import SupplierView from './pages/admin/Suppliers/SupplierView';
import EditPickup from './pages/Booking/EditPickup';
import DriverView from './pages/admin/Driver/DriverView';
import SupplierProfile from './pages/Profile/SupplierProfile';
import SupplierInformation from './pages/Booking/SupplierInformation';
import SupplierProfileEdit from './pages/Profile/SupplierProfileEdit';
import DriverListMap from './components/DriverListMap';
import DriverSimulation from './components/DriverSimulator';
import SignupPage from './pages/SignupPage';


const App = () => {

  console.log("App component rendered");

  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          <Route path="dscheduledtasks">
            <Route index element={<ScheduledTaskList />} />
            <Route path="details" element={<TScheduledTaskList />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Layout />}>
              <Route element={<ProtectedRoute allowedRoles={[1]} />}>
                <Route path="users">
                  <Route index element={<UserList />} />
                  <Route path="new" element={<UserForm />} />
                  <Route path="view/:userId" element={<UserView />} />
                  <Route path="edit/:userId" element={<UserEdit />} />
                </Route>
                <Route path="roles">
                  <Route index element={<RoleList />} />
                  <Route path="new" element={<RoleForm />} />
                  <Route path="edit/:roleId" element={<RoleEdit />} />
                  <Route path="delete/:roleId" element={<RoleDelete />} />
                </Route>
                <Route path="user-roles">
                  <Route index element={<UserRoleList />} />
                  <Route path="new" element={<UserRoleForm />} />
                  <Route path="edit/:userRoleId" element={<EditUserRole />} />
                  <Route path="delete/:userRoleId" element={<DeleteUserRole />} />
                </Route>
              </Route>

              <Route element={<ProtectedRoute allowedRoles={[1, 3]} />}>
                <Route path="address" element={<AddressComponent />} />
                <Route path="booking">
                  <Route path="/booking/pickupList" element={<PickupList />} />
                  <Route path="/booking/pickupCreatePage" element={<SupplierInformation />} />
                  <Route path="/booking/edit/:pickupId" element={<EditPickup />} />
                </Route>
              </Route>

              <Route element={<ProtectedRoute allowedRoles={[1,2, 3]} />}>
                {/* <Route path="/driver/tasks" element={<DriverTasks />} /> */}
                <Route path="scheduledtasks">
                  <Route index element={<TScheduledTaskList />} />
                  <Route path="details/:pickupId" element={<ScheduledTaskDetails />} />
                </Route>
              </Route>

              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<HomePage />} />
              {/* <Route path="/pickup/itemList" element={<ItemSelector />} /> */}

              {/* InventoryItems */}
              <Route path="inventoryItems">
                <Route index element={<InventoryItemList />} />
                <Route path="new" element={<InventoryItemForm />} />
                <Route path="edit/:inventoryItemId" element={<InventoryItemEdit />} />
              </Route>

              {/* Vehicles */}
              <Route path="vehicles">
                <Route index element={<VehicleList />} />
                <Route path="new" element={<VehicleForm />} />
                <Route path="edit/:vehicleId" element={<EditVehicle />} />
                <Route path="delete/:vehicleId" element={<DeleteVehicle />} />
              </Route>

              {/* Drivers */}
              <Route path="drivers">
                <Route index element={<DriverList />} />
                <Route path="new" element={<DriverForm />} />
                <Route path="edit/:id" element={<DriverEdit />} />
                <Route path="delete/:id" element={<DriverDelete />} />
                <Route path="view/:id" element={<DriverView />} />
              </Route>

              {/* Suppliers */}
              <Route path="supplier">
                <Route index element={<SupplierList />} />
                <Route path="new" element={<SupplierForm />} />
                <Route path="edit/:id" element={<SupplierEdit />} />
                <Route path="delete/:id" element={<SupplierDelete />} />
                <Route path="view/:id" element={<SupplierView />} />
              </Route>

              {/* Misc Pages */}
              
              <Route path="/supplier/:id" element={<SupplierProfile />} />
              <Route path="/profile" element={<SupplierProfilePage />} />
              <Route path="/profile/edit" element={<SupplierProfileEdit />} />
              <Route path="contact" element={<ContactComponent />} />
              <Route path="address" element={<AddressComponent />} />
              <Route path="analytics" element={<AnalyticsComponent />} />
              <Route path="geotrack" element={<DriverListMap />} />
              <Route path="dummydriver" element={<DriverSimulation />} />
              <Route path="history" element={<ActivityLog />} />
              <Route path="settings" element={<Settings />} />

            </Route>
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <ToastContainer position="top-right" autoClose={3000} />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
