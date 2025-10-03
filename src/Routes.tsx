import { Routes, Route, Outlet } from 'react-router';
import Dashboard from './pages/dashboard/Dashboard';
import Users from './pages/usersManagement/users/Users';
import Distributors from './pages/usersManagement/distributors/Distributors';
import CreateDistributor from './pages/usersManagement/distributors/Create';
import CreateUser from './pages/usersManagement/users/Create';
import TransportManifest from './pages/transport-manifest/TransportManifest';
import HubUsers from './pages/usersManagement/hubUsers/HubUsers';
import CreateHubUser from './pages/usersManagement/hubUsers/Create';
import RouteGuard from './components/RouteGuard';
import { PermissionAdminModules } from './constants/permissions';
import NotFoundPage from './pages/NotFound';
// import Book from './pages/book/Book';
import BookingHistory from './pages/book/history/History';
import Drivers from './pages/drivers/Drivers';
import CreateDriver from './pages/drivers/Create';
import Vehicles from './pages/vehicles/Vehicles';
import CreateVehicle from './pages/vehicles/Create';
import Settings from './pages/settings/Settings';
import Parcels from './pages/book/Parcels';
import Remittance from './pages/remittance/Remittance';
import Payout from './pages/payout/Payout';
import CreateBankPage from './pages/settings/CreateBank';
import MapView from './pages/map-view/MapView';
import SendSMS from './pages/usersManagement/sms/SendSms';

function AppRoutes() {
  return (
    <Routes>
      <Route index element={<Dashboard />} />
      <Route
        path="users"
        element={
          <RouteGuard requiredPermission={PermissionAdminModules.user.LIST}>
            <Outlet />
          </RouteGuard>
        }
      >
        <Route index element={<Users />} />
        <Route
          path="create"
          element={
            <RouteGuard requiredPermission={PermissionAdminModules.user.CREATE}>
              <CreateUser />
            </RouteGuard>
          }
        />
        <Route
          path="edit"
          element={
            <RouteGuard requiredPermission={PermissionAdminModules.user.UPDATE}>
              <CreateUser />
            </RouteGuard>
          }
        />
      </Route>
      <Route
        path="hubs"
        element={
          <RouteGuard requiredPermission={PermissionAdminModules.hub.LIST}>
            <Outlet />
          </RouteGuard>
        }
      >
        <Route index element={<Distributors />} />
        <Route
          path="create"
          element={
            <RouteGuard requiredPermission={PermissionAdminModules.hub.CREATE}>
              <CreateDistributor />
            </RouteGuard>
          }
        />
        <Route
          path="edit"
          element={
            <RouteGuard requiredPermission={PermissionAdminModules.hub.UPDATE}>
              <CreateDistributor />
            </RouteGuard>
          }
        />
      </Route>
      <Route
        path="hub-users"
        element={
          <RouteGuard requiredPermission={PermissionAdminModules.hubUser.LIST}>
            <Outlet />
          </RouteGuard>
        }
      >
        <Route index element={<HubUsers />} />
        <Route
          path="create"
          element={
            <RouteGuard
              requiredPermission={PermissionAdminModules.hubUser.CREATE}
            >
              <CreateHubUser />
            </RouteGuard>
          }
        />
        <Route
          path="edit"
          element={
            <RouteGuard
              requiredPermission={PermissionAdminModules.hubUser.UPDATE}
            >
              <CreateHubUser />
            </RouteGuard>
          }
        />
      </Route>
      <Route
        path="transport-manifest"
        element={
          <RouteGuard
            requiredPermission={PermissionAdminModules.transport.LIST}
          >
            <Outlet />
          </RouteGuard>
        }
      >
        <Route index element={<TransportManifest />} />
        {/* <Route path="create" element={<CreateDistributor />} />
        <Route path="edit" element={<CreateDistributor />} /> */}
      </Route>
      <Route
        path="drivers"
        element={
          <RouteGuard requiredPermission={PermissionAdminModules.driver.LIST}>
            <Outlet />
          </RouteGuard>
        }
      >
        <Route index element={<Drivers />} />
        <Route
          path="create"
          element={
            <RouteGuard
              requiredPermission={PermissionAdminModules.driver.CREATE}
            >
              <CreateDriver />
            </RouteGuard>
          }
        />
        <Route
          path="edit"
          element={
            <RouteGuard
              requiredPermission={PermissionAdminModules.driver.UPDATE}
            >
              <CreateDriver />
            </RouteGuard>
          }
        />
      </Route>
      <Route
        path="vehicles"
        element={
          <RouteGuard requiredPermission={PermissionAdminModules.vehicle.LIST}>
            <Outlet />
          </RouteGuard>
        }
      >
        <Route index element={<Vehicles />} />
        <Route
          path="create"
          element={
            <RouteGuard
              requiredPermission={PermissionAdminModules.vehicle.CREATE}
            >
              <CreateVehicle />
            </RouteGuard>
          }
        />
        <Route
          path="edit"
          element={
            <RouteGuard
              requiredPermission={PermissionAdminModules.vehicle.UPDATE}
            >
              <CreateVehicle />
            </RouteGuard>
          }
        />
      </Route>
      <Route
        path="remittance"
        element={
          <RouteGuard
            requiredPermission={PermissionAdminModules.remittance.LIST}
          >
            <Outlet />
          </RouteGuard>
        }
      >
        <Route index element={<Remittance />} />
      </Route>
      <Route
        path="payout"
        element={
          <RouteGuard requiredPermission={PermissionAdminModules.payout.LIST}>
            <Outlet />
          </RouteGuard>
        }
      >
        <Route index element={<Payout />} />
      </Route>
      <Route path="history" element={<Outlet />}>
        <Route index element={<BookingHistory />} />
      </Route>
      {/* <Route path="create-parcel" element={<Outlet />}>
        <Route index element={<Book />} />
      </Route> */}
      <Route
        path="parcels"
        element={
          <RouteGuard requiredPermission={PermissionAdminModules.parcel.LIST}>
            <Outlet />
          </RouteGuard>
        }
      >
        <Route index element={<Parcels />} />
      </Route>
      <Route path="sms" element={<Outlet />}>
        <Route index element={<SendSMS />} />
      </Route>
      <Route
        path="settings"
        element={
          <RouteGuard requiredPermission={PermissionAdminModules.settings.list}>
            <Outlet />
          </RouteGuard>
        }
      >
        <Route index element={<Settings />} />
        <Route
          path="create-bank"
          element={
            <RouteGuard
              requiredPermission={PermissionAdminModules.settings.add_bank}
            >
              <CreateBankPage />
            </RouteGuard>
          }
        />
        <Route
          path="edit-bank"
          element={
            <RouteGuard
              requiredPermission={PermissionAdminModules.settings.update_banks}
            >
              <CreateBankPage />
            </RouteGuard>
          }
        />
      </Route>
      <Route path="map-view" element={<Outlet />}>
        <Route index element={<MapView />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
