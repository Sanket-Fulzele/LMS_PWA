export interface PickupDetailGeneralCardGridDTO {
    pickupId: number;
    pickupNumber?: string;
    requestedPickupDate: Date;
    requestedTimeSlot: string;
    contactName: string;
    contactNumber: string;
    overallInstructionsForDriver?: string;
    pickupTypeId: number;
    pickupType?: string;
    pickupStatusId: number;
    pickupStatus?: string;
    driverId?: number;
    driverName?: string;
    vehicleId?: number;
    vehicleNumber?: string;
    address?: string;
    actualPickupTimestamp?: Date;
    actualDeliveryTimestamp?: Date;
    // addressDetails?: IAddress;
}

export interface PickupUpdateDriverRequest {
    pickupId: number;
    driverId: number;
    vehicleId: number;
}

export interface PickupDetailGeneralCardGridFilter {
    searchDate?: Date;
    driverId: number;
    supplierId: number;
}