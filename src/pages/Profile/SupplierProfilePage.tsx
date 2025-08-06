import React from 'react';
import SupplierProfile from './SupplierProfile';
import { Supplier } from '../../interfaces/Supplier';

const dummySupplier: Supplier = {
  supplierId: 1,
  companyName: 'LogiCorp Pvt. Ltd.',
  contactName: 'Ravi Kumar',
  email: 'ravi@logicorp.com',
  phone: '+91-9876543210',
  address: '123 Industrial Area',
  city: 'Mumbai',
  state: 'Maharashtra',
  postalCode: '400001',
  country: 'India',
  isActive: true,
  billingAddress: {
    street: '456 Billing St',
    city: 'Pune',
    state: 'Maharashtra',
    postalCode: '411001',
    country: 'India'
  },
  pickingAddress: {
    street: '789 Picking Lane',
    city: 'Navi Mumbai',
    state: 'Maharashtra',
    postalCode: '400706',
    country: 'India'
  },
  deliveryAddress: {
    street: '321 Delivery Road',
    city: 'Thane',
    state: 'Maharashtra',
    postalCode: '400601',
    country: 'India'
  },
    profileImage: null,
  documents: [] 
};


const SupplierProfilePage = () => {
  return (
    <div className="container py-4">
      <SupplierProfile  />
    </div>
  );
};

export default SupplierProfilePage;
