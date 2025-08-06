// src/config/menuConfig.ts
import { MenuItemDTO } from "./models/allmodels";
import { getIconComponent } from "./icons";

// ------------------- ADMIN MENU -------------------
export const AdminMenuList: MenuItemDTO[] = [
  { title: "Dashboard", path: "/dashboard", icon: "BsHouseDoor" },

  {
    title: "User Management",
    icon: "BsPeople",
    roles: [1],
    children: [
      {
        title: "Users",
        icon: "FaUserCircle",
        children: [
          { title: "User List", path: "/users", icon: "FaUserCircle" },
          { title: "New User", path: "/users/new", icon: "FaUserPlus" },
        ],
      },
      {
        title: "Roles",
        icon: "FaUserShield",
        children: [
          { title: "Role List", path: "/roles", icon: "BsPeople" },
          { title: "New Role", path: "/roles/new", icon: "FaUserPlus" },
        ],
      },
      {
        title: "User Roles",
        icon: "FaUserShield",
        children: [
          { title: "User Role List", path: "/user-roles", icon: "BsPeople" },
          { title: "New User Role", path: "/user-roles/new", icon: "FaUserPlus" },
        ],
      },
    ],
  },

  // {
  //   title: "Bookings",
  //   icon: "BsClipboardCheck",
  //   roles: [1, 2],
  //   children: [
  //     { title: "Create Pickup", path: "/booking/pickupCreatePage", icon: "BsJournalCheck" },
  //     { title: "Pickup List", path: "/booking/pickupList", icon: "BsBoxArrowRight" },
  //   ],
  // },

  // {
  //   title: "Inventory Item",
  //   icon: "BsTruck",
  //   children: [
  //     { title: "Inventory List", path: "/inventoryItems", icon: "BsTruck" },
  //     { title: "New Inventory", path: "/inventoryItems/new", icon: "FaUserPlus" },
  //   ],
  // },

  {
    title: "Vehicles",
    icon: "BsTruck",
    children: [
      { title: "Vehicle List", path: "/vehicles", icon: "BsTruck" },
      { title: "New Vehicle", path: "/vehicles/new", icon: "FaUserPlus" },
    ],
  },

  // {
  //   title: "Scheduled Task",
  //   icon: "BsClockHistory", // ✅ replaced invalid "Truck" with a valid icon
  //   children: [

  //     { title: "Scheduled List", path: "/scheduledtasks", icon: "Truck" },
  //     // { title: "Scheduled Detail", path: "/scheduledtasks/details", icon: "FaUserPlus" },

  //   ],
  // },

  {
    title: "Supplier",
    icon: "BsTruck",
    children: [
      { title: "Supplier List", path: "/supplier", icon: "BsTruck" },
      { title: "New Supplier", path: "/supplier/new", icon: "FaUserPlus" },
    ],
  },

  {
    title: "Drivers",
    icon: "BsPersonBadge",
    children: [
      { title: "Driver List", path: "/drivers", icon: "BsPersonBadge" },
      { title: "New Driver", path: "/drivers/new", icon: "FaUserPlus" },
    ],
  },

  {
    title: "Address",
    path: "/address",
    icon: "BsGeoAlt",
    roles: [1, 2],
  },

  // { title: "Analytics", path: "/analytics", icon: "BsGraphUp" },
  { title: "GeoTrack", path: "/geotrack", icon: "FaUserCircle" },
  { title: "Profile", path: "/profile", icon: "FaUserCircle" },
  // { title: "Settings", path: "/settings", icon: "BsGear" },
];

// ------------------- SUPPLIER MENU -------------------
export const SupplierMenuList: MenuItemDTO[] = [
  { title: "Dashboard", path: "/dashboard", icon: "BsHouseDoor" },

  {
    title: "Bookings",
    icon: "BsClipboardCheck",
    roles: [1, 2],
    children: [
      { title: "Create Pickup", path: "/booking/pickupCreatePage", icon: "BsJournalCheck" },
      { title: "Pickup List", path: "/booking/pickupList", icon: "BsBoxArrowRight" },
    ],
  },
  {
    title: "Inventory Item",
    icon: "BsTruck",
    children: [
      { title: "Inventory List", path: "/inventoryItems", icon: "BsTruck" },
      { title: "New Inventory", path: "/inventoryItems/new", icon: "FaUserPlus" },
    ],
  },
  // {
  //   title: "Vehicles",
  //   icon: "BsTruck",
  //   children: [
  //     { title: "Vehicle List", path: "/vehicles", icon: "BsTruck" },
  //     { title: "New Vehicle", path: "/vehicles/new", icon: "FaUserPlus" },
  //   ],
  // },

  // {
  //   title: "Drivers",
  //   icon: "BsPersonBadge",
  //   children: [
  //     { title: "Driver List", path: "/drivers", icon: "BsPersonBadge" },
  //     { title: "New Driver", path: "/drivers/new", icon: "FaUserPlus" },
  //   ],
  // },

  {
    title: "Address",
    path: "/address",
    icon: "BsGeoAlt",
    roles: [1, 2],
  },

  // { title: "Analytics", path: "/analytics", icon: "BsGraphUp" },
  { title: "GeoTrack", path: "/geotrack", icon: "FaUserCircle" },
  { title: "Profile", path: "/profile", icon: "FaUserCircle" },
  // { title: "Settings", path: "/settings", icon: "BsGear" },
];

// ------------------- DRIVER MENU -------------------
export const DriverMenuList: MenuItemDTO[] = [
  { title: "Dashboard", path: "/dashboard", icon: "BsHouseDoor" },

  {
    title: "Vehicles",
    icon: "BsTruck",
    children: [
      { title: "Vehicle List", path: "/vehicles", icon: "BsTruck" },
      { title: "New Vehicle", path: "/vehicles/new", icon: "FaUserPlus" },
    ],
  },
  {
    title: "Scheduled Task",
    icon: "BsClockHistory", //replaced invalid "Truck" with a valid icon
    children: [
      { title: "Scheduled List", path: "/scheduledtasks", icon: "BsListCheck" },
      // { title: "Scheduled Detail", path: "/scheduledtasks/details", icon: "FaUserPlus" },
    ],
  },
  {
    title: "Drivers",
    icon: "BsPersonBadge",
    children: [
      { title: "Driver List", path: "/drivers", icon: "BsPersonBadge" },
      { title: "New Driver", path: "/drivers/new", icon: "FaUserPlus" },
    ],
  },

  // { title: "Analytics", path: "/analytics", icon: "BsGraphUp" },
  { title: "Profile", path: "/profile", icon: "FaUserCircle" },
  // { title: "Settings", path: "/settings", icon: "BsGear" },
];

// ------------------- ROLE-BASED ACCESS -------------------
export const getAccessibleMenus = (roles: number[]): MenuItemDTO[] => {
  if (roles?.length) {
    if (roles.includes(1)) {
      return AdminMenuList;
    } else if (roles.includes(2)) {
      return DriverMenuList;
    } else if (roles.includes(3)) {
      return SupplierMenuList;
    }
  }
  return [];
};
