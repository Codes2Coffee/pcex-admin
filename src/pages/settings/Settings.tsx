import { useGet } from '@/hooks/react-query/react-query';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { Center, SegmentedControl, Stack, Text } from '@mantine/core';
import { useState } from 'react';
import Shipping from './Shipping';
import Package from './Package';
import Calculations from './Calculations';
import { useAuth } from '@/components/AuthProvider';
import { hasPermission } from '@/utils/permission';
import { PermissionAdminModules } from '@/constants/permissions';
import Banks from './Banks';
import SMSTemplates from './SMSTemplates';

function Settings() {
  useDashboardSelector('settings');
  const { currentUser, permissions } = useAuth();

  const {
    data: settingsData,
    isLoading,
    error,
  } = useGet('/admin/settings', ['getSettingsData']);

  console.log({ settingsData, isLoading, error });

  const segmentData = [
    ...(currentUser?.super_user ||
    hasPermission({
      I: PermissionAdminModules.settings.get_shipping,
      permissions: permissions,
    })
      ? [{ label: 'SHIPPING', value: 'shipping' }]
      : []),
    ...(currentUser?.super_user ||
    hasPermission({
      I: PermissionAdminModules.settings.get_package_size,
      permissions: permissions,
    })
      ? [{ label: 'PACKAGE', value: 'package' }]
      : []),
    ...(currentUser?.super_user ||
    hasPermission({
      I: PermissionAdminModules.settings.get_profit_distribution,
      permissions: permissions,
    })
      ? [{ label: 'CALCULATIONS', value: 'calculations' }]
      : []),
    ...(currentUser?.super_user ||
    hasPermission({
      I: PermissionAdminModules.settings.get_banks,
      permissions: permissions,
    })
      ? [{ label: 'BANKS', value: 'banks' }]
      : []),
    { label: 'SMS', value: 'sms' },
  ];
  const [active, setActive] = useState<
    'shipping' | 'package' | 'calculations' | 'banks' | 'sms' | undefined
  >(
    segmentData[0]?.value as
      | 'shipping'
      | 'package'
      | 'calculations'
      | 'banks'
      | 'sms'
      | undefined,
  );

  return (
    <Stack align="flex-start" mt="md">
      {segmentData.length > 0 ? (
        <>
          <SegmentedControl
            value={active}
            onChange={(value) =>
              setActive(
                value as
                  | 'shipping'
                  | 'package'
                  | 'calculations'
                  | 'banks'
                  | 'sms',
              )
            }
            data={segmentData}
            color="phBlue.9"
            radius="md"
            size="sm"
            mb={40}
          />
          {active === 'shipping' ? (
            <Shipping settingsData={settingsData} />
          ) : active === 'package' ? (
            <Package settingsData={settingsData} />
          ) : active === 'calculations' ? (
            <Calculations />
          ) : active === 'sms' ? (
            <SMSTemplates />
          ) : (
            <Banks />
          )}
        </>
      ) : (
        <>
          <Center>
            <Text>You have no permission.</Text>
          </Center>
        </>
      )}
    </Stack>
  );
}

export default Settings;
