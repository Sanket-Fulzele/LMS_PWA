// HttpService.ts
import axios from 'axios';
import TokenService from './TokenService';
import { DropdownItem, Role, SavePermissionPayload } from '../interfaces/allInterface';
import { Vehicle, VehicleDetailDTO } from '../interfaces/Vehicle';
import { Driver, DriverDetailsDTO } from '../interfaces/Driver';
import { IInventoryItem } from '../interfaces/InventoryItem';
import { IAddress } from '../interfaces/Address';
import { ISupplier, SupplierDetailsDTO } from '../interfaces/Supplier';
import { UserRole } from '../interfaces/UserRole';
import { User } from '../interfaces/User';
import { IPickupDetailDriverCardDTO } from '../components/ScheduledTasks/ScheduledTaskList/TScheduledTaskListpp';
import { PickupDetailGeneralCardGridDTO, PickupDetailGeneralCardGridFilter } from '../interfaces/PickupGeneralCardView';
import { IPickupItemChangeStatusRequest } from '../interfaces/pickUpItems';
import { base64ToFile } from '../components/helper';
import { SupplierProfile } from "../interfaces/SupplierProfile";
import { IPickupChangeStatusRequest, IPickupDetailDTO, IPickupRequest, UpdateDriver } from '../interfaces/bookItem';
import { PickupTimelineGroup } from '../interfaces/PickupTimeline';
import { IDriverLocation, IGeoLocationCardGridDTO, IGeoLocationCardGridFilter } from '../interfaces/DriverLocation';


// const API_HOST = 'https://192.168.1.95:4232';
// const API_HOST = 'https://192.168.1.74:5280';
// const API_HOST = 'http://localhost:5280';
// const API_HOST = 'https://192.168.1.74:5280';
const API_HOST = 'https://103.119.198.238:5280';

const API_URL = `${API_HOST}/api`;
export const SERVERStaticContentRootPath = `${API_HOST}/staticFiles`;  //http://localhost:5280/staticFiles/desktopImage.jpg
export const SERVERDriverlocationHub = `${API_HOST}/locationHub`;

const HttpService = axios.create({
  baseURL: `${API_URL}`,
  withCredentials: true,
});

HttpService.interceptors.request.use(config => {
  const token = TokenService.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const APIs = {
  auth: {
    login: async (username: string, password: string) => {
      return await HttpService.post('/auth/login', { username, password });
    },
    myDetails: async () => {
      return await HttpService.post('/auth/MyDetails');
    }
  },

  dropdown: {
    getAll: async (type: string): Promise<DropdownItem[]> => {
      try {
        const res = await HttpService.get(`/dropdown/${type}`);
        return res.data;
      } catch (error) {
        console.error(`Failed to load dropdown data for ${type}`, error);
        return [];
      }
    }
  },

  driverlocation: {
    updateSingle: async (location: IDriverLocation): Promise<boolean> => {
      try {
        await HttpService.post(`/driverlocation/update`, location);
        return true;
      } catch (error) {
        console.error('Failed to update single driver location', error);
        return false;
      }
    },

    updateBulk: async (locations: IDriverLocation[]): Promise<boolean> => {
      try {
        await HttpService.post(`/driverlocation/updatebulk`, locations);
        return true;
      } catch (error) {
        console.error('Failed to update multiple driver locations', error);
        return false;
      }
    }
  },

  scheduledTasks: {
    GetPickupDetailForDriverCards: async (pickupId?: number, driverId?: number): Promise<IPickupDetailDriverCardDTO[]> => {
      try {
        const params = new URLSearchParams();
        if (pickupId !== undefined) params.append('pickupid', pickupId.toString());
        if (driverId !== undefined) params.append('driverid', driverId.toString());

        const res = await HttpService.get(`/scheduledTasks/driver/pickUpCards?${params.toString()}`);
        return res.data;
      } catch (error) {
        console.error(`Failed to load pickup cards`, error);
        return [];
      }
    },

    getGeneralPickUpCards: async (filter: PickupDetailGeneralCardGridFilter): Promise<PickupDetailGeneralCardGridDTO[]> => {
      try {
        const res = await HttpService.post('/ScheduledTasks/generalPickUpCardsByBody', filter);
        return res.data;
      } catch (error) {
        console.error('Failed to load general pickup cards', error);
        return [];
      }
    }
  },

  driverLocation: {
    GetGeoLocationCardGridDetails: async (filter: IGeoLocationCardGridFilter): Promise<IGeoLocationCardGridDTO[]> => {
      try {
        const res = await HttpService.post('/driverlocation/GeoLocationCardDetails', filter);
        return res.data;
      } catch (error) {
        console.error(`Failed to load pickup cards`, error);
        return [];
      }
    }
  },

  role: {
    getRoles: async () => {
      return await HttpService.get<Role[]>(`/roles`);
    },
    getRoleslist: async (): Promise<Role[]> => {
      return await HttpService.get<Role[]>(`/roles`).then(res => res.data);
    },

    getRoleById: async (roleId: number) => {
      return await HttpService.get<Role>(`/roles/${roleId}`);
    },

    getMenusByRole: async (roleId: number) => {
      return await HttpService.get<any[]>(`/roles/menus-for-role/${roleId}`);
    },

    addRole: async (role: Role) => {
      return await HttpService.post<{ message: string }>(`/roles/add`, role);
    },

    updateRole: async (roleId: number, role: Role) => {
      return await HttpService.post<{ message: string }>(`/roles/update/${roleId}`, role);
    },

    deleteRole: async (roleId: number) => {
      return await HttpService.post<{ message: string }>(`/roles/delete/${roleId}`);
    }
  },

  users: {
    getAll: async (): Promise<User[]> =>
      await HttpService.get('/user/all').then(res => res.data),

    getById: async (id: number): Promise<User> =>
      await HttpService.get(`/user/${id}`).then(res => res.data),

    add: async (data: User): Promise<number> =>
      await HttpService.post('/user/add', data).then(res => res.data.userId),

    update: async (data: User): Promise<string> =>
      await HttpService.put('/user/update', data).then(res => res.data.message),

    delete: async (id: number): Promise<string> =>
      await HttpService.delete(`/user/delete/${id}`).then(res => res.data.message),
  },

  permissions: {
    getPermissionsForRole: async (roleId: number) => {
      return await HttpService.get(`/permissions/for-role/${roleId}`);
    },
    savePermissions: async (data: SavePermissionPayload) => {
      return await HttpService.post('/permissions/save', data);
    }
  },

  menu: {
    getMenuByUser: async (userId: number) => {
      return await HttpService.get(`/permissions/user-menus/${userId}`);
    }
  },

  pickup: {
    getAll: async (): Promise<IPickupDetailDTO[]> =>
      await HttpService.get('/pickups/details').then(res => res.data),

    getById: async function (id: number, actionType: number = 0): Promise<IPickupDetailDTO> {
      let url = `/pickups/details/${id}`;
      if (actionType > 0) {
        url += `?action=${actionType}`;
      }
      const response = await HttpService.get(url);
      return response.data;
    },

    add: async (data: IPickupRequest): Promise<number> =>
      await HttpService.post('/pickups/add', data).then(res => res.data),

    update: async (data: IPickupRequest): Promise<number> =>
      await HttpService.put(`/pickups/${data.pickupId}`, data).then(res => res.data),

    delete: async (id: number): Promise<number> =>
      await HttpService.delete(`/pickups/${id}`).then(res => res.data),

    GetLogTimeline: async (id: number): Promise<PickupTimelineGroup[]> =>
      await HttpService.get(`/pickups/GetPickupTimeline/${id}`).then(res => res.data),

    updatePickupStatus: async (payload: IPickupChangeStatusRequest): Promise<boolean> => {
      try {
        const formData = new FormData();
        formData.append('pickupId', payload.pickupId.toString());
        formData.append('pickupStatusId', payload.pickupStatusId.toString());
        if (payload.comment) {
          formData.append('comment', payload.comment);
        }

        if (payload.signImages && payload.signImages.length > 0) {
          payload.signImages.forEach((file) => {
            formData.append('signImages', file); //  this must match the parameter name in C#
          });
        }
        if (payload.signImageCodes && payload.signImageCodes.length > 0) {
          payload.signImageCodes.forEach((codes, index) => {
            const fileName = `signature${index}_${Date.now()}.png`;
            const imageFile = base64ToFile(codes, fileName);
            formData.append("signImages", imageFile); // backend should accept IFormFileCollection with name "images"
            formData.append("signImageCodes", codes); // backend should accept string with name "imageCodes"
          });
        }

        await HttpService.put(`/pickups/changeStatus`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        return true;
      } catch (error) {
        console.error('Failed to update pickup status', error);
        return false;
      }
    },

    updatePickupItemStatus: async (payload: IPickupItemChangeStatusRequest): Promise<boolean> => {
      try {
        const formData = new FormData();
        formData.append("pickupItemId", payload.pickupItemId.toString());
        formData.append("pickupItemStatusId", payload.pickupItemStatusId.toString());
        if (payload.comment) {
          formData.append("comment", payload.comment);
        }
        if (payload.images && payload.images.length > 0) {
          payload.images.forEach((file, index) => {
            formData.append("images", file); // backend should accept IFormFileCollection with name "images"
          });
        }
        if (payload.imageCodes && payload.imageCodes.length > 0) {
          payload.imageCodes.forEach((codes, index) => {
            const fileName = `statusImage${index}_${Date.now()}.png`;
            const imageFile = base64ToFile(codes, fileName);
            formData.append("images", imageFile); // backend should accept IFormFileCollection with name "images"
            formData.append("imageCodes", codes); // backend should accept string with name "imageCodes"
          });
        }

        await HttpService.post(`/pickupItems/changeStatus`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        return true;
      } catch (error) {
        console.error('Failed to update pickup item status', error);
        return false;
      }
    },

    updateDriver: async (data: UpdateDriver): Promise<number> =>
      await HttpService.post('/pickups/updatedriver', data).then(res => res.data),
  },

  supplier: {
    getAll: async (): Promise<SupplierDetailsDTO[]> =>
      await HttpService.get('/suppliers/details').then(res => res.data),

    getById: async (id: number): Promise<SupplierDetailsDTO> =>
      await HttpService.get(`/suppliers/details/${id}`).then(res => res.data),

    add: async (data: SupplierDetailsDTO): Promise<number> =>
      await HttpService.post('/suppliers/add', data).then(res => res.data),

    update: async (data: SupplierDetailsDTO): Promise<number> =>
      await HttpService.put(`/suppliers/${data.supplierId}`, data).then(res => res.data),

    delete: async (id: number): Promise<number> =>
      await HttpService.delete(`/suppliers/${id}`).then(res => res.data),
  },

  vehicles: {
    getAll: async (): Promise<VehicleDetailDTO[]> =>
      await HttpService.get('/vehicles').then(res => res.data),

    getById: async (id: number): Promise<VehicleDetailDTO> =>
      await HttpService.get(`/vehicles/details/${id}`).then(res => res.data),

    add: async (data: Vehicle): Promise<number> =>
      await HttpService.post('/vehicles/add', data).then(res => res.data),

    update: async (data: Vehicle): Promise<number> =>
      await HttpService.put(`/vehicles/${data.vehicleId}`, data).then(res => res.data),

    delete: async (id: number): Promise<number> =>
      await HttpService.delete(`/vehicles/${id}`).then(res => res.data),
  },

  drivers: {
    getAll: async (): Promise<DriverDetailsDTO[]> =>
      await HttpService.get('/drivers/details').then(res => res.data),

    getById: async (id: number): Promise<DriverDetailsDTO> =>
      await HttpService.get(`/drivers/details/${id}`).then(res => res.data),

    add: async (data: Driver): Promise<{ driverId: number }> =>
      await HttpService.post('/drivers/add', data).then(res => res.data),

    update: async (data: Driver): Promise<number> =>
      await HttpService.put(`/drivers/${data.driverId}`, data).then(res => res.data),

    updateFormData: async (data: FormData): Promise<number> =>
      await HttpService.post(`/drivers/update`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }).then(res => res.data),

    delete: async (id: number): Promise<number> =>
      await HttpService.delete(`/drivers/${id}`).then(res => res.data),
  },

  address: {
    getAll: async (): Promise<IAddress[]> =>
      await HttpService.get('/addresss').then(res => res.data),

    getById: async (id: number): Promise<IAddress> =>
      await HttpService.get(`/addresss/${id}`).then(res => res.data),

    add: async (data: IAddress): Promise<number> =>
      await HttpService.post('/addresss/add', data).then(res => res.data),

    update: async (data: IAddress): Promise<number> =>
      await HttpService.put(`/addresss/${data.addressId}`, data).then(res => res.data),

    delete: async (id: number): Promise<number> =>
      await HttpService.delete(`/addresss/${id}`).then(res => res.data),
  },

  inventoryItems: {
    getAll: async (): Promise<IInventoryItem[]> =>
      await HttpService.get('/inventoryItems').then(res => res.data),

    getById: async (id: number): Promise<IInventoryItem> =>
      await HttpService.get(`/inventoryItems/${id}`).then(res => res.data),

    add: async (data: IInventoryItem): Promise<number> =>
      await HttpService.post('/inventoryItems/add', data).then(res => res.data),

    update: async (data: IInventoryItem): Promise<number> =>
      await HttpService.put(`/inventoryItems/${data.inventoryItemId}`, data).then(res => res.data),

    delete: async (id: number): Promise<number> =>
      await HttpService.delete(`/inventoryItems/${id}`).then(res => res.data),

    addBarCodes: async (id: number, barCodes: string[]): Promise<any> =>
      await HttpService.post(`/inventoryItems/${id}/addBarCodes`, { barCodes: barCodes }).then(res => res.data),

    getBarCodes: async (id: number): Promise<any> =>
      await HttpService.post(`/inventoryItems/${id}/getBarCodes`).then(res => res.data),

  },

  userRoles: {
    getAll: async (): Promise<UserRole[]> =>
      await HttpService.get('/userroles').then(res => res.data),

    getById: async (id: number): Promise<UserRole> =>
      await HttpService.get(`/userroles/${id}`).then(res => res.data),

    getByUserId: async (userId: number): Promise<UserRole[]> =>
      await HttpService.get(`/userroles/by-user/${userId}`).then(res => res.data),

    add: async (data: UserRole): Promise<number> =>
      await HttpService.post('/userroles/add', data).then(res => res.data),

    update: async (id: number, data: UserRole): Promise<number> =>
      await HttpService.put(`/userroles/update/${id}`, data).then(res => res.data),

    delete: async (id: number): Promise<number> =>
      await HttpService.delete(`/userroles/delete/${id}`).then(res => res.data),
  },

  SupplierProfile: {
    getAll: async (): Promise<SupplierProfile[]> => {
      const res = await axios.get<SupplierProfile[]>(`${API_URL}/SupplierProfile`);
      return res.data;
    },
    getById: async (id: number): Promise<SupplierProfile> => {
      const res = await axios.get<SupplierProfile>(`${API_URL}/SupplierProfile/${id}`);
      return res.data;
    },
    create: async (supplier: SupplierProfile): Promise<SupplierProfile> => {
      const res = await axios.post<SupplierProfile>(`${API_URL}/SupplierProfile`, supplier);
      return res.data;
    },

    update: async (id: number, supplier: SupplierProfile): Promise<void> => {
      await axios.put(`${API_URL}/SupplierProfile/${id}`, supplier);
    },

    delete: async (id: number): Promise<void> => {
      await axios.delete(`${API_URL}/SupplierProfile/${id}`);
    },
  },

};

export default HttpService;