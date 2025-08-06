import { APIs } from "./HttpService";
import TokenService from "./TokenService";

const login = async (username: string, password: string) => {
    const response = await APIs.auth.login(username, password);
    if (response.status !== 200) {
        throw new Error("Unauthorized");
    }          
    if(response.data){
        TokenService.setToken(response.data.token);
        TokenService.setRefreshToken(response.data.refreshToken);
    }  
    return response.data; // Return user data if needed
  };

  const myDetails = async () => {
    const response = await APIs.auth.myDetails();
    if (response.status !== 200) {
        throw new Error("Unauthorized");
    }            
    return response.data.user; // Return user data if needed
  };
  
  const myMenus = async (roleId: number) => {
    const response =  await APIs.role.getMenusByRole(roleId);    
    return response.data; // Return user data if needed 
  };

  const logout = () => {
    TokenService.removeToken();
    TokenService.removeRefreshToken();
  };

const AuthService = {
    login,
    logout,
    myDetails,
    myMenus
  };

export default AuthService;
