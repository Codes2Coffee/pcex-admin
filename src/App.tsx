import './App.css';
import AppRoutes from './Routes';
import Layout from './components/layout/Layout';
// import Login from './pages/auth/Login';

function App() {
  // return <Login />;
  return (
    <>
      <Layout>
        <AppRoutes />
      </Layout>
    </>
  );
}

export default App;
