export interface User {
  profileImage?: null;
  userId?: number;
  username: string;
  passwordHash: string;
  email: string;
  phone: string;
  isActive: boolean;
  roles: number[] ;
  primaryAddressId?: number;
  billingAddressId?: number;
  pickUpAddressId?: number;
  deliverAddressId?: number;
}

export interface IUser {
  userId?: number;
  username?: string;
  passwordHash?: string;
  email?: string;
  phone?: string;
  isActive: boolean;
  roles?: number[];
  primaryAddressId?: number;
  billingAddressId?: number;
  pickUpAddressId?: number;
  deliverAddressId?: number;
}