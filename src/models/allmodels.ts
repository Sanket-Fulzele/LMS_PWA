export interface MenuItemDTO {
  menuId?: number;
  title: string;
  path?: string;
  parentMenuId?: number;
  children?: MenuItemDTO[];
  icon?: string;
  roles?: number[];
}


export interface SidebarMenuProps {
  menuData: MenuItemDTO[];
}


