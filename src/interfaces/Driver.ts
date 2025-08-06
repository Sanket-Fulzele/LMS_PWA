import { IAddress } from "./Address";

export interface IDriver {
  driverId: number;
  driverName?: string | null;
  phone?: string | null;
  licenseNumber?: string | null;
  vehicleNumber?: string | null;
  isActive: boolean;
  email?: string | null;
  primaryAddressId?: number | null;
  userId?: number | null;
  primaryAddress?: IAddress;
}

export interface Driver {
  driverId: number;
  driverName?: string;
  phone?: string;
  licenseNumber?: string;
  vehicleNumber?: string;
  isActive: boolean;
  email?: string | null;  
  primaryAddressId?: number | null;
  userId?: number | null;
  primaryAddress?: IAddress; 
}

export interface DriverDetailsDTO {
  profilePictureUrl: string | undefined;
  status?: string | undefined;
  documents?: any;
  isActive: boolean;
  driverId: number;
  driverName?: string | null;
  phone?: string | null;
  licenseNumber?: string | null;
  vehicleNumber?: string | null;
  email?: string | null;
  primaryAddressId?: number | null;
  userId?: number | null;
  primaryAddress?: IAddress;
}
