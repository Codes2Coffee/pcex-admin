import { login, LoginRequest } from '@/api/auth';
import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from 'react';
// import { useNavigate } from 'react-router';

type AuthContextType = {
  authToken?: string | null;
  handleLogin: (data: LoginRequest) => Promise<void>;
  handleLogout: () => Promise<void>;
  currentUser?: string | null;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = PropsWithChildren;

export default function AuthProvider({ children }: AuthProviderProps) {
  //   const navigate = useNavigate();
  const [authToken, setAuthToken] = useState<string | null>();
  const [currentUser, setCurrentUser] = useState<string | null>();

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    const storedToken = localStorage.getItem('token');
    console.log('STORAGE: ', storedToken, storedUser);

    // Safely parse stored user
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Error parsing stored user:', error);
        localStorage.removeItem('currentUser'); // Clear invalid data
      }
    }

    // Safely parse stored token
    if (storedToken) {
      try {
        setAuthToken(JSON.parse(storedToken));
      } catch (error) {
        console.error('Error parsing stored token:', error);
        localStorage.removeItem('token'); // Clear invalid data
      }
    }
  }, []);

  async function handleLogin(data: LoginRequest) {
    try {
      const response = await login(data);
      localStorage.setItem('token', response?.data);
      localStorage.setItem('currentUser', data.email);
      setAuthToken(response);
      setCurrentUser(data.email);
    } catch (error) {
      console.log('Login failed:', error);
    }
  }
  const handleLogout = async () => {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    setCurrentUser(undefined);
    setAuthToken(null);
    // navigate("/login");
  };

  //   const isAuthenticated = !!currentUser;
  return (
    <AuthContext.Provider
      value={{ authToken, currentUser, handleLogin, handleLogout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used inside of an auth provider.');
  }

  return context;
}
