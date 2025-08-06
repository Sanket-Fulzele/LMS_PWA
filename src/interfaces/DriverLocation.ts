import { IAddress } from "./Address";

export interface IDriverLocation {
  driverId: number;
  latitude: number;
  longitude: number;
}

export interface IGeoLocationCardGridFilter {
  userId: number;
  supplierId: number;
}

export interface IGeoLocationCardGridDTO {
  pickupId: number;
  pickupNumber?: string;
  supplierId: number;
  pickupTypeId: number;
  pickupType?: string;
  driverId?: number;
  driverName?: string;
  vehicleId?: number;
  vehicleNumber?: string;
  address?: string;
  addressDetails?: IAddress;  
  latitude: number;
  longitude: number;
}


