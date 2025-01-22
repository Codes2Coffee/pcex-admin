import { axios } from "@/config/axios";
import { errorNotification } from "@/helpers/notification";

export interface LoginRequest {
    email: string;
    password: string;
  }
  
//   export interface LoginResponse {
//     token: string; // Replace with actual response fields
//     refreshToken?: string;
//   }
  
  export const login = async (data: LoginRequest): Promise<any> => {
    try {
      const response = await axios.post("/admin/auth/login", data);
      return response;
    } catch (error: any) {
        if(error.code==='invalid-credentials'){
            errorNotification('Invalid Credentials.');
        }else{
            errorNotification('Something went wrong while logging in.');
        }
      if (error?.response?.data) {
        console.error("Axios error:", error.response?.data);
      } else {
        console.error("Unknown error:", error);
      }
      throw error;
    }
  };

  export const getPermissions = async (): Promise<any> => {
    try {
      const response = await axios.get("/admin/permission");
      return response;
    } catch (error: any) {
        
      if (error?.response?.data) {
        console.error("Axios error:", error.response?.data);
      } else {
        console.error("Unknown error:", error);
      }
      throw error;
    }
  };