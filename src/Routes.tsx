import { Routes, Route, Outlet } from 'react-router';
import Dashboard from './pages/dashboard/Dashboard';
import Users from './pages/usersManagement/users/Users';
import Distributors from './pages/usersManagement/distributors/Distributors';
import CreateDistributor from './pages/usersManagement/distributors/Create';
import CreateUser from './pages/usersManagement/users/Create';
import Deliveries from './pages/deliveryManagement/Deliveries';
import HubUsers from './pages/usersManagement/hubUsers/HubUsers';
import CreateHubUser from './pages/usersManagement/hubUsers/Create';
import RouteGuard from './components/RouteGuard';

function AppRoutes() {
  return (
    <Routes>
      <Route index element={<Dashboard />} />
      <Route
        path="users"
        element={
          <RouteGuard requiredPermission="admin.user.list">
            <Outlet />
          </RouteGuard>
        }
      >
        <Route index element={<Users />} />
        <Route path="create" element={<CreateUser />} />
        <Route path="edit" element={<CreateUser />} />
      </Route>
      <Route path="distributors" element={<Outlet />}>
        <Route index element={<Distributors />} />
        <Route path="create" element={<CreateDistributor />} />
        <Route path="edit" element={<CreateDistributor />} />
      </Route>
      <Route path="hub-users" element={<Outlet />}>
        <Route index element={<HubUsers />} />
        <Route path="create" element={<CreateHubUser />} />
        <Route path="edit" element={<CreateHubUser />} />
      </Route>
      <Route path="deliveries" element={<Outlet />}>
        <Route index element={<Deliveries />} />
        {/* <Route path="create" element={<CreateDistributor />} />
        <Route path="edit" element={<CreateDistributor />} /> */}
      </Route>
    </Routes>
  );
}

export default AppRoutes;
