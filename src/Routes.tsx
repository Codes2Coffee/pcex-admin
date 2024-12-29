import { Routes, Route, Outlet } from 'react-router';
import Dashboard from './pages/dashboard/Dashboard';
import Users from './pages/usersManagement/users/Users';
import Distributors from './pages/usersManagement/distributors/Distributors';
import CreateDistributor from './pages/usersManagement/distributors/Create';

function AppRoutes() {
  return (
    <Routes>
      <Route index element={<Dashboard />} />
      <Route path="users" element={<Users />} />
      <Route path="distributors" element={<Outlet />}>
        <Route index element={<Distributors />} />
        <Route path="create" element={<CreateDistributor />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
