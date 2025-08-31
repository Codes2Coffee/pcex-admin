import {
  Box,
  Image,
  NavLink,
  ScrollArea,
  Space,
  Stack,
  Text,
} from '@mantine/core';
import {
  IconCalendarDollar,
  IconCash,
  // IconCheckupList,
  IconChevronRight,
  IconClipboardList,
  IconExchange,
  IconLayoutDashboardFilled,
  IconLogout,
  IconMessage,
  IconSettingsFilled,
  IconSteeringWheelFilled,
  IconTruck,
  IconUserFilled,
  IconUsersGroup,
} from '@tabler/icons-react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { useNavigate } from 'react-router';
import { useAuth } from '../AuthProvider';
import PCEXLOGO from '../../assets/svg/dashboard-logo.svg';
import { PermissionAdminModules } from '@/constants/permissions';
import { hasPermission } from '@/utils/permission';

type NavItem = {
  id: string;
  label: string;
  href?: string;
  icon?: React.ReactNode;
  sublinks?: NavItem[];
  rightSection?: JSX.Element;
  enabled?: boolean;
  requiredPermissions?: string[];
};

const navData: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '/',
    icon: <IconLayoutDashboardFilled />,
  },
  {
    id: 'users_management',
    label: 'Users Management',
    icon: <IconUsersGroup />,
    requiredPermissions: [
      PermissionAdminModules.user.LIST,
      PermissionAdminModules.hub.LIST,
      PermissionAdminModules.hubUser.LIST,
    ],
    rightSection: (
      <IconChevronRight
        size="1rem"
        stroke={1.5}
        className="mantine-rotate-rtl"
      />
    ),
    sublinks: [
      {
        label: 'Users',
        href: '/users',
        id: 'users',
        requiredPermissions: [PermissionAdminModules.user.LIST],
      },
      {
        label: 'Hubs',
        href: '/hubs',
        id: 'hubs',
        requiredPermissions: [PermissionAdminModules.hub.LIST],
      },
      {
        label: 'Hub Users',
        href: '/hub-users',
        id: 'hubusers',
        requiredPermissions: [PermissionAdminModules.hubUser.LIST],
      },
    ],
  },
  {
    id: 'parcel-management',
    label: 'Parcel Management',
    icon: <IconExchange />,
    href: '/parcels',
    requiredPermissions: [PermissionAdminModules.parcel.LIST],
  },
  // {
  //   id: 'parcel-management',
  //   label: 'Parcel Management',
  //   icon: <IconExchange />,
  //   rightSection: (
  //     <IconChevronRight
  //       size="1rem"
  //       stroke={1.5}
  //       className="mantine-rotate-rtl"
  //     />
  //   ),
  //   sublinks: [
  //     { label: 'Create', href: '/create-parcel', id: 'create-parcel' },
  //     { label: 'History', href: '/history', id: 'history' },
  //   ],
  // },
  {
    id: 'transport-manifest',
    label: 'Transport Manifest',
    href: '/transport-manifest',
    icon: <IconClipboardList />,
    requiredPermissions: [PermissionAdminModules.transport.LIST],
  },
  {
    id: 'drivers',
    label: 'Driver Management',
    href: '/drivers',
    icon: <IconSteeringWheelFilled />,
    requiredPermissions: [PermissionAdminModules.driver.LIST],
  },
  {
    id: 'vehicles',
    label: 'Vehicle Management',
    href: '/vehicles',
    icon: <IconTruck />,
    requiredPermissions: [PermissionAdminModules.vehicle.LIST],
  },
  {
    id: 'remittance',
    label: 'Remittance',
    href: '/remittance',
    icon: <IconCalendarDollar />,
    requiredPermissions: [PermissionAdminModules.remittance.LIST],
  },
  {
    id: 'payout',
    label: 'Payout',
    href: '/payout',
    icon: <IconCash />,
    requiredPermissions: [PermissionAdminModules.payout.LIST],
  },
  {
    id: 'sms',
    label: 'SMS',
    href: '/sms',
    icon: <IconMessage />,
    // requiredPermissions: [PermissionAdminModules.payout.LIST],
  },
  // {
  //   id: 'wallet',
  //   label: 'Wallet & Financial Management',
  //   href: '/finance',
  //   icon: <IconAdjustmentsDollar />,
  //   enabled: false,
  // },
  {
    id: 'settings',
    label: 'System Configuration',
    href: '/settings',
    icon: <IconSettingsFilled />,
    enabled: true,
    requiredPermissions: [PermissionAdminModules.settings.list],
  },
  {
    id: 'account',
    label: 'Account',
    href: '/account',
    icon: <IconUserFilled />,
    enabled: false,
  },
];

function Sidenav() {
  const { selected, setSelected } = useDashboardStore();
  const navigate = useNavigate();
  const { handleLogout, permissions, currentUser } = useAuth();

  const handleLinkClick = (id: string, href?: string) => {
    setSelected(id);
    if (href) {
      navigate(href);
    }
  };

  const renderNavItems = (items: NavItem[]) => {
    return items.map((item) => {
      const hasSublinks = item.sublinks && item.sublinks.length > 0;
      const isActive = selected === item.id;
      const hasPermissionsMain =
        currentUser?.super_user ||
        (item.requiredPermissions
          ? hasPermission({
              I: item.requiredPermissions,
              permissions: permissions,
            })
          : true);

      const hasPermissionsChildren = hasSublinks
        ? item.sublinks!.some(
            (subLink) =>
              currentUser?.super_user ||
              (subLink.requiredPermissions
                ? hasPermission({
                    I: subLink.requiredPermissions,
                    permissions: permissions,
                  })
                : true),
          )
        : true;
      if (!hasPermissionsMain && (!hasSublinks || !hasPermissionsChildren)) {
        return null;
      }
      if (hasSublinks) {
        const filteredSublinks = item.sublinks!.filter((subLink) => {
          return (
            currentUser?.super_user ||
            (subLink.requiredPermissions
              ? hasPermission({
                  I: subLink.requiredPermissions,
                  permissions: permissions,
                })
              : true)
          );
        });
        if (filteredSublinks.length === 0) {
          return null;
        }
        return (
          <NavLink
            key={item.id}
            px={40}
            py={15}
            label={item.label}
            leftSection={item.icon}
            rightSection={item.rightSection}
            disabled={item.enabled != undefined ? !item.enabled : false}
            color="orange"
            c={
              isActive ||
              item.sublinks!.some((link) =>
                location.pathname.includes(link.href!),
              )
                ? '#FF4500'
                : 'defaultBlue.9'
            }
            styles={() => ({
              root: {
                borderLeft:
                  isActive ||
                  item.sublinks!.some((link) =>
                    location.pathname.includes(link.href!),
                  )
                    ? '4px solid #FF4500'
                    : '0px',
              },
            })}
            active={
              isActive ||
              filteredSublinks.some((link) =>
                location.pathname.includes(link.href!),
              )
            }
            onClick={() => handleLinkClick(item.id)}
            defaultOpened={filteredSublinks.some((link) =>
              location.pathname.includes(link.href!),
            )}
          >
            {filteredSublinks.map((subLink) => {
              const isSubLinkActive = selected === subLink.id;

              return (
                <NavLink
                  key={subLink.id}
                  label={subLink.label}
                  disabled={
                    subLink.enabled != undefined ? !subLink.enabled : false
                  }
                  color="orange"
                  c={
                    isSubLinkActive || location.pathname.includes(subLink.href!)
                      ? '#FF4500'
                      : 'defaultBlue.9'
                  }
                  px={40}
                  py={15}
                  active={
                    isSubLinkActive || location.pathname.includes(subLink.href!)
                  }
                  onClick={() => handleLinkClick(subLink.id, subLink.href)}
                />
              );
            })}
          </NavLink>
        );
      }
      return (
        <NavLink
          key={item.id}
          px={40}
          py={15}
          label={item.label}
          leftSection={item.icon}
          disabled={item.enabled != undefined ? !item.enabled : false}
          color="orange"
          variant="light"
          c={isActive ? '#FF4500' : 'defaultBlue.9'}
          styles={() => ({
            root: {
              borderLeft: isActive ? '4px solid #FF4500' : '0px',
            },
          })}
          active={isActive}
          onClick={() => handleLinkClick(item.id, item.href)}
        />
      );
    });
  };
  return (
    <ScrollArea h={'100%'} scrollbarSize={4}>
      <Stack pb={40} pt={60} gap={0}>
        <Box px={50}>
          <Image src={PCEXLOGO} />
        </Box>
        <Box bg={'#F7FAFE'} py={24} px={32} mt={40}>
          <Text fs={'20'} fw={'600'}>
            {currentUser?.super_user ? 'SUPER ADMIN' : 'ADMIN'}
          </Text>
        </Box>
        <Space h={40} />
        {renderNavItems(navData)}
        <NavLink
          px={40}
          py={15}
          label={'Logout'}
          leftSection={<IconLogout />}
          color="orange"
          variant="light"
          c={'defaultBlue.9'}
          onClick={() => {
            handleLogout();
          }}
        />
      </Stack>
    </ScrollArea>
  );
}

export default Sidenav;
