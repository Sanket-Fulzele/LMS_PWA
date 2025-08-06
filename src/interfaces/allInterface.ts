
export interface DropdownItem {
  id: number;
  name: string;
}


export interface Role {
  roleId: number;
  roleName: string;
  description?: string;
}

export interface MenuItem {
  menuId: number;
  title: string;
  path?: string;
}

export interface Permission {
  menuId: number;
  title: string;
  canView: boolean;
  canAdd: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

export interface SavePermission {
  menuId: number;
  canView: boolean;
  canAdd: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

export interface SavePermissionPayload {
  roleId: number;
  permissions: SavePermission[];
}

