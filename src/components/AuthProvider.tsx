import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from 'react';
import { login, LoginRequest } from '@/api/auth';

type AuthContextType = {
  authToken?: string | null;
  handleLogin: (data: LoginRequest) => Promise<void>;
  handleLogout: () => Promise<void>;
  currentUser?: string | null;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = PropsWithChildren;

export default function AuthProvider({ children }: AuthProviderProps) {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    const storedToken = localStorage.getItem('token');

    setLoading(true);

    setTimeout(() => {
      try {
        if (storedUser) {
          setCurrentUser(storedUser);
        }
        if (storedToken) {
          setAuthToken(JSON.parse(storedToken));
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        localStorage.removeItem('currentUser');
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    }, 500); // Simulating delay for localStorage parsing
  }, []);

  async function handleLogin(data: LoginRequest) {
    try {
      const response = await login(data);
      localStorage.setItem('token', JSON.stringify(response));
      localStorage.setItem('currentUser', data.email);
      setAuthToken(response);
      setCurrentUser(data.email);
    } catch (error) {
      console.error('Login failed:', error);
    }
  }

  async function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    setAuthToken(null);
    setCurrentUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ authToken, currentUser, handleLogin, handleLogout, loading }}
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
