import { useGet } from '@/hooks/react-query/react-query';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { Button, Flex, Stack } from '@mantine/core';
import { useState } from 'react';
import Shipping from './Shipping';
import Package from './Package';

function Settings() {
  useDashboardSelector('settings');
  //
  const [active, setActive] = useState<'shipping' | 'package'>('shipping');
  //
  const {
    data: settingsData,
    isLoading,
    error,
  } = useGet('/admin/settings', ['getSettingsData']);

  console.log({ settingsData, isLoading, error });


  return (
    <Stack align="flex-start" mt={'md'}>
      <Flex gap={20} align={'center'} mb={40}>
        <Button
          color={'phBlue.9'}
          variant={active === 'shipping' ? 'filled' : 'light'}
          size="md"
          radius={'md'}
          onClick={() => setActive('shipping')}
        >
          SHIPPING
        </Button>
        <Button
          color="phBlue.9"
          variant={active === 'package' ? 'filled' : 'light'}
          size="md"
          radius={'md'}
          onClick={() => setActive('package')}
        >
          PACKAGE
        </Button>
      </Flex>
      {active === 'shipping' ? (
        <Shipping settingsData={settingsData} />
      ) : (
        <Package settingsData={settingsData} />
      )}
    </Stack>
  );
}

export default Settings;
