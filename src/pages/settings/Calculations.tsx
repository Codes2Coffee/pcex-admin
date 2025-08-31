import BlueButton from '@/components/BlueButton';
import Can from '@/components/Can';
import { PermissionAdminModules } from '@/constants/permissions';
import { errorNotification, successNotification } from '@/helpers/notification';
import { useGet, usePatch } from '@/hooks/react-query/react-query';
import { usePermissions } from '@/hooks/usePermission';
import { Grid, Group, NumberInput, Paper } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useEffect } from 'react';

interface CalculationValues {
  destination_hub: number;
  contingency: number;
  service_fee: number;
  origin_hub: number;
  incoming_dfo_commission: number;
  outgoing_dfo_commission: number;
  tri_media: number;
}

function Calculations() {
  const { hasPermission } = usePermissions();
  const { mutate, isPending } = usePatch('/admin/settings/profit-distribution');
  const { data } = useGet('/admin/settings/profit-distribution', [
    'getCalculations',
  ]);

  const form = useForm<CalculationValues>({
    initialValues: {
      destination_hub: 0,
      contingency: 0,
      service_fee: 0,
      origin_hub: 0,
      incoming_dfo_commission: 0,
      outgoing_dfo_commission: 0,
      tri_media: 0,
    },
  });

  useEffect(() => {
    if (data) {
      form.setValues(data);
    }
  }, [data]);

  const handleSubmit = (values: CalculationValues) => {
    if (
      !hasPermission(PermissionAdminModules.settings.update_profit_distribution)
    ) {
      errorNotification(
        'You do not have permission to update profit distribution settings.',
      );
      return;
    }
    mutate(values, {
      onSuccess: () => {
        successNotification('Successfully updated calculation values.');
      },
      onError: (err: any) => {
        const errorMessage =
          err?.message || err?.message?.[0] || err?.code || '';
        errorNotification(
          `Something went wrong while updating calculation values. ${errorMessage}`,
        );
      },
    });
  };

  return (
    <form onSubmit={form.onSubmit(handleSubmit)} style={{ width: '100%' }}>
      <Paper p={40} w={'100%'} mt={'lg'}>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              required
              rightSection="%"
              {...form.getInputProps('origin_hub')}
              label="Origin hub"
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              required
              rightSection="%"
              {...form.getInputProps('destination_hub')}
              label="Destination Hub"
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              required
              rightSection="%"
              {...form.getInputProps('incoming_dfo_commission')}
              label="Incoming DFO Commission"
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              required
              rightSection="%"
              {...form.getInputProps('outgoing_dfo_commission')}
              label="Outgoing DFO Commission"
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              required
              rightSection="%"
              {...form.getInputProps('contingency')}
              label="Contingency"
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              required
              rightSection="%"
              {...form.getInputProps('service_fee')}
              label="Service Fee"
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              required
              rightSection="%"
              {...form.getInputProps('tri_media')}
              label="Tri-media"
            />
          </Grid.Col>
        </Grid>
      </Paper>
      <Can I={PermissionAdminModules.settings.update_profit_distribution}>
        <Group justify="center" p={50}>
          <BlueButton
            type="submit"
            size="md"
            loading={isPending}
            disabled={isPending}
          >
            Update
          </BlueButton>
        </Group>
      </Can>
    </form>
  );
}

export default Calculations;
