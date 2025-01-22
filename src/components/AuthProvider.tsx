import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from 'react';
import { login, LoginRequest } from '@/api/auth';
import { axios } from '@/config/axios';
import { Permissions } from '@/utils/permission';

type AuthContextType = {
  authToken?: string | null;
  currentUser?: any;
  permissions?: Permissions;
  handleLogin: (data: LoginRequest) => Promise<void>;
  handleLogout: () => Promise<void>;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = PropsWithChildren;

export default function AuthProvider({ children }: AuthProviderProps) {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [permissions, setPermissions] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      setLoading(true);
      const storedToken = localStorage.getItem('token');

      if (storedToken) {
        try {
          const token = JSON.parse(storedToken);
          setAuthToken(token);

          // Fetch user profile and permissions
          const [userResponse, permissionsResponse] = await Promise.all([
            axios.get('/admin/user/profile'),
            axios.get('/admin/permission'),
          ]);

          setCurrentUser(userResponse);
          setPermissions(permissionsResponse);
        } catch (error) {
          console.error('Error initializing auth:', error);
          handleLogout();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  async function handleLogin(data: LoginRequest) {
    try {
      const response = await login(data);

      // Store token in localStorage
      localStorage.setItem('token', JSON.stringify(response));
      setAuthToken(response);

      // Fetch user profile and permissions
      const [userResponse, permissionsResponse] = await Promise.all([
        axios.get('/admin/user/profile'),
        axios.get('/admin/permission'),
      ]);

      setCurrentUser(userResponse);
      setPermissions(permissionsResponse);
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  async function handleLogout() {
    localStorage.removeItem('token');
    setAuthToken(null);
    setCurrentUser(null);
    setPermissions(null);
  }

  return (
    <AuthContext.Provider
      value={{
        authToken,
        currentUser,
        permissions,
        handleLogin,
        handleLogout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
