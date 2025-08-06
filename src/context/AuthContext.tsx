import React, { createContext, useState, ReactNode, useEffect, useContext } from 'react';
import TokenService from '../services/TokenService';
import AuthService from '../services/AuthService';
import { useNavigate, useLocation } from 'react-router-dom';
import { IUser } from '../interfaces/User';

interface AuthContextType {
    isAuthenticated: boolean;
    user?: IUser;
    menus?: any[];
    login: (username: string, password: string, redirectPath?: string) => any;
    autoLogin: (redirectPath?: string) => any;
    logout: () => any;
    loadingUser: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [loadingUser, setLoadingUser] = useState(true);
    const [user, setUser] = useState<any>(null);
    const [menus, setMenus] = useState<any[]>([]);
    const [isAuthenticated, setIsAuthenticated] = useState(!!TokenService.getToken());
    const location = useLocation();
    const navigate = useNavigate();




    //Automatically fetch user context on mount if token exists
    useEffect(() => {
        if (TokenService.getToken()) {
            fetchContextUser();
        } else {
            setLoadingUser(false);
        }
        const savedMenus = localStorage.getItem("menus");
        if (savedMenus) setMenus(JSON.parse(savedMenus));
    }, []);

    useEffect(() => {
        if (menus.length > 0) {
            localStorage.setItem("menus", JSON.stringify(menus));
        }
    }, [menus]);

    // Get previous path from location.state or default to dashboard
    const previousPath = (location.state as any)?.from || "/";

    const fetchMenusByRole = async (roleId: number) => {
        const res = await AuthService.myMenus(roleId);
        setMenus(res);
        return res;
    };

    const fetchContextUser = async (redirectPath?: string) => {
        setLoadingUser(true);
        if (TokenService.getToken()) {
            try {
                const userData = await AuthService.myDetails();
                if (userData) {
                    setUser(userData);
                    setIsAuthenticated(true);
                    await fetchMenusByRole(userData.roles[0]);
                    if (redirectPath) {
                        navigate(redirectPath);
                    }
                    return userData;
                }
            } catch (error) {
                logout();
            } finally {
                setLoadingUser(false);
            }
        }
    };

    const login = async (username: string, password: string, redirectPath?: string) => {
        try {
            setLoadingUser(true);
            var isAuthenticated = await AuthService.login(username, password);
            if (isAuthenticated) {
                const userData = await AuthService.myDetails();
                // console.log("User DatA:", userData);
                localStorage.setItem("menus", JSON.stringify(userData));

                if (userData) {
                    setUser(userData);
                    setIsAuthenticated(true);
                    await fetchMenusByRole(userData.roles[0]);
                    setLoadingUser(false);
                    navigate("/");
                    return userData;
                }
            }
            setLoadingUser(false);
        } catch (error) {
            setLoadingUser(false);
            logout();
            throw error;
        }

    };

    const autoLogin = (redirectPath?: string) => {
        return fetchContextUser(redirectPath);
    };

    const logout = () => {
        localStorage.removeItem('menus')
        setUser(null);
        setIsAuthenticated(false);
        AuthService.logout();
        navigate("/login");
    };



    return (
        <AuthContext.Provider value={{ isAuthenticated, user, menus, login, autoLogin, logout, loadingUser }}>
            {children}
        </AuthContext.Provider>
    );
};


const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export { AuthContext, AuthProvider, useAuth };
