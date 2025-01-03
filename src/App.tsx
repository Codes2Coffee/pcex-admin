import './App.css';
import AppRoutes from './Routes';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/layout/Layout';
// import Login from './pages/auth/Login';

function App() {
  // return <Login />;
  return (
    <>
      <ProtectedRoute>
        <Layout>
          <AppRoutes />
        </Layout>
      </ProtectedRoute>
    </>
  );
}

export default App;
