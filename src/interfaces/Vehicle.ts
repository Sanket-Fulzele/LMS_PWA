export interface Vehicle {
  vehicleId: number;
  vehicleNumber: string;
  vehicleType: string;
  capacity: number;
  driverId: number;
  isActive?: boolean ;
}

export interface IVehicle {
  vehicleId: number;
  vehicleNumber: string;
  vehicleType: string;
  capacity: number;
  driverId: number;
}

export interface VehicleDetailDTO {
    vehicleId: number;
    vehicleNumber?: string;
    vehicleType?: string;
    capacity: number;
    driverId: number;
    driverName?: string;
    isActive?: boolean;
}

export function mapVehicleDetailDTOToVehicle(dto: VehicleDetailDTO): Vehicle {
  return {
    vehicleId: dto.vehicleId,
    vehicleNumber: dto.vehicleNumber || '',
    vehicleType: dto.vehicleType || '',
    capacity: dto.capacity,
    driverId: dto.driverId,
    isActive: dto.isActive,
  };
}

