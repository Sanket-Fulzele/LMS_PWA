import React, { useContext, useEffect, useState, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Container, Nav } from 'react-bootstrap';
import * as BiIcons from 'react-icons/bi';
import * as AiIcons from 'react-icons/ai';
import * as MdIcons from 'react-icons/md';
import { IconType } from 'react-icons';
import NavbarComponent from './NavbarComponent';
import './Layout.css';
import { MenuItemDTO, SidebarMenuProps } from '../models/allmodels';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { getAccessibleMenus } from '../MenuList';
import { APIs } from '../services/HttpService';

export const IconMap: { [key: string]: IconType } = {
  ...BiIcons,
  ...AiIcons,
  ...MdIcons
};

const getIconComponent = (iconName: string) => {
  return IconMap[iconName] || null;
};

const Layout = () => {
  const auth = useContext(AuthContext);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const location = useLocation();
  const [notificationsCount] = useState(3);
  const [menuList, setMenuList] = useState<MenuItemDTO[]>([]);
  const sidebarRef = useRef<HTMLDivElement>(null);

  const [userDetails, setUserDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await APIs.auth.myDetails();
        if (data) {
          console.log("User details fetched:", data, data.data.user.email);
          setUserDetails(data.data.user);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    if (auth?.user?.roles) {
      setMenuList(getAccessibleMenus(auth.user.roles));
    }
  }, [auth?.user?.userId]);

  // Close mobile sidebar when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mobileSidebarOpen && sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
        setMobileSidebarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mobileSidebarOpen]);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleMobileSidebar = () => setMobileSidebarOpen(!mobileSidebarOpen);

  const handleLogout = async () => {
    await auth?.logout();
    toast.success("Logout successful!");
  };

  const SidebarMenu: React.FC<SidebarMenuProps> = ({ menuData }) => {
    // const [openMenu, setOpenMenu] = useState<string | null>(null);
    const [openMenus, setOpenMenus] = useState<Set<string>>(new Set());




    // const handleToggle = (menuTitle: string) => {
    //   setOpenMenu((prev) => (prev === menuTitle ? null : menuTitle));
    // };

    const handleToggle = (menuTitle: string) => {
      setOpenMenus(prev => {
        const newSet = new Set(prev);
        if (newSet.has(menuTitle)) {
          newSet.delete(menuTitle);
        } else {
          newSet.add(menuTitle);
        }
        return newSet;
      });
    };

    useEffect(() => {
      const activeMenus = new Set<string>();

      const markParentsActive = (menus: MenuItemDTO[]) => {
        for (const menu of menus) {
          if (menu.children) {
            const isChildActive = menu.children.some(
              (child) =>
                child.path === location.pathname ||
                (child.children && child.children.some((gchild) => gchild.path === location.pathname))
            );
            if (isChildActive) {
              activeMenus.add(menu.title);
              markParentsActive(menu.children);
            }
          }
        }
      };

      markParentsActive(menuData);
      setOpenMenus(activeMenus);
    }, [location.pathname, menuData]);



    // recursive renderer
    const renderMenu = (menus: MenuItemDTO[], level = 0) =>
      menus.map((menu) => {
        const Icon = menu.icon ? getIconComponent(menu.icon) : null;
        // const isOpen = openMenu === menu.title;
        const isOpen = openMenus.has(menu.title);

        const hasChildren = menu.children && menu.children.length > 0;
        const isActiveParent =
          hasChildren &&
          menu.children?.some(
            (child) =>
              child.path === location.pathname ||
              (child.children && child.children.some((gchild) => gchild.path === location.pathname))
          );

        return (
          <div key={menu.title} className={`mb-1 menu-level-${level}`}>
            <div
              className={`d-flex align-items-center justify-content-between px-3 py-2 sidebar-parent ${isActiveParent ? 'active-parent' : ''}`}
              style={{ paddingLeft: `${level * 15}px` }}
              onClick={() => hasChildren && handleToggle(menu.title)}
              role={hasChildren ? "button" : undefined}
              tabIndex={hasChildren ? 0 : undefined}
            >
              <div className="d-flex align-items-center gap-3">
                {Icon && <Icon size={18} className="sidebar-icon" />}
                {menu.path && !hasChildren ? (
                  <NavLink
                    to={menu.path}
                    className="text-decoration-none text-white"
                    onClick={e => e.stopPropagation()} 
                  >
                    {menu.title}
                  </NavLink>
                ) : (
                  <span
                    className="text-white cursor-pointer"
                    style={{ userSelect: "none" }}
                  >
                    {menu.title}
                  </span>
                )}
              </div>
              {hasChildren && (
                <span
                  className="accordion-icon cursor-pointer"
                >
                  {isOpen ? (
                    <BiIcons.BiChevronDown size={16} />
                  ) : (
                    <BiIcons.BiChevronRight size={16} />
                  )}
                </span>
              )}
            </div>
            {hasChildren && (
              <div
                className={`sidebar-children parent-open-11 ${isOpen ? 'open' : ''}`}
                style={{
                  maxHeight: isOpen ? '300px' : '0px',
                  overflowY: isOpen ? 'auto' : 'hidden',
                  transition: 'max-height 0.3s ease',
                }}
              >
                {renderMenu(menu.children!, level + 1)}
              </div>
            )}
          </div>
        );
      });

    return <div className="sidebar p-3">{renderMenu(menuData)}</div>;
  };

  return (
    <div className="app-container">
      <NavbarComponent
        sidebarOpen={sidebarOpen}
        mobileSidebarOpen={mobileSidebarOpen}
        notificationsCount={notificationsCount}
        toggleSidebar={toggleSidebar}
        toggleMobileSidebar={toggleMobileSidebar}
        onLogout={handleLogout}
        user={userDetails}
      />

      <div className="app-body">
        {mobileSidebarOpen && (
          <div
            className="sidebar-overlay"
            onClick={() => setMobileSidebarOpen(false)}
          />
        )}

        <div
          ref={sidebarRef}
          className={`app-sidebar ${sidebarOpen ? 'open' : 'closed'} ${mobileSidebarOpen ? 'mobile-open' : ''
            }`}
        >
          <div className="sidebar-header d-flex align-items-center justify-content-between p-3">
            {sidebarOpen && !loading && (
              <Link to="/profile" className="text-decoration-none w-100">
                <div className="user-info text-center cursor-pointer">
                  <div className="user-avatar mx-auto mb-2">
                    <img
                      src={`https://ui-avatars.com/api/?name=${userDetails?.username || 'Guest'
                        }&background=0D6EFD&color=fff`}
                      alt="User"
                      className="rounded-circle"
                      width="40"
                      height="40"
                    />
                  </div>
                  <div className="user-name text-white fw-semibold">
                    {userDetails?.username || 'Guest User'}
                  </div>
                  <div className="user-role text-white-50 small">
                    {userDetails?.email || 'No email available'}
                  </div>
                </div>
              </Link>
            )}
          </div>

          <SidebarMenu menuData={menuList} />
        </div>

        {/* Main Content */}
        <main className={`app-content ${sidebarOpen ? 'content-open' : 'content-closed'}`}>
          <Container className="py-3 px-2">
            <Outlet />
          </Container>
        </main>
      </div>

      <footer
        className={`app-footer bg-light py-3 border-top${!sidebarOpen ? ' sidebar-closed' : ''
          }`}
      >
        <Container>
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-center">
            <small className="text-muted mb-2 mb-md-0">
              &copy; {new Date().getFullYear()} LogisticsPro Management System
            </small>
            <div className="d-flex">
              <Nav.Link href="#" className="px-2 text-muted small">
                Privacy Policy
              </Nav.Link>
              <Nav.Link href="#" className="px-2 text-muted small">
                Terms of Service
              </Nav.Link>
              <Nav.Link href="#" className="px-2 text-muted small">
                Contact Us
              </Nav.Link>
            </div>
          </div>
        </Container>
      </footer>
    </div>
  );
};

export default Layout;
