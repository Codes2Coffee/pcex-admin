import { useGet } from '@/hooks/react-query/react-query';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { SegmentedControl, Stack } from '@mantine/core';
import { useState } from 'react';
import Shipping from './Shipping';
import Package from './Package';
import Calculations from './Calculations';

function Settings() {
  useDashboardSelector('settings');

  const [active, setActive] = useState<'shipping' | 'package'>('shipping');

  const {
    data: settingsData,
    isLoading,
    error,
  } = useGet('/admin/settings', ['getSettingsData']);

  console.log({ settingsData, isLoading, error });

  return (
    <Stack align="flex-start" mt="md">
      <SegmentedControl
        value={active}
        onChange={(value) => setActive(value as 'shipping' | 'package')}
        data={[
          { label: 'SHIPPING', value: 'shipping' },
          { label: 'PACKAGE', value: 'package' },
          { label: 'CALCULATIONS', value: 'calculations' },
        ]}
        color="phBlue.9"
        radius="md"
        size="sm"
        mb={40}
      />
      {active === 'shipping' ? (
        <Shipping settingsData={settingsData} />
      ) : active === 'package' ? (
        <Package settingsData={settingsData} />
      ) : (
        <Calculations />
      )}
    </Stack>
  );
}

export default Settings;
