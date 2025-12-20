import BlueButton from '@/components/BlueButton';
import Can from '@/components/Can';
import { PermissionAdminModules } from '@/constants/permissions';
import { errorNotification, successNotification } from '@/helpers/notification';
import { usePost } from '@/hooks/react-query/react-query';
import { usePermissions } from '@/hooks/usePermission';
import {
  Flex,
  Grid,
  Group,
  NumberInput,
  Paper,
  Switch,
  Text,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useEffect } from 'react';

interface Props {
  settingsData: any;
}

function Shipping({ settingsData }: Props) {
  const { mutate, isPending } = usePost('/admin/settings/shipping');
  const { hasPermission } = usePermissions();
  const initialShippingSettings = {
    shipping_base_rate: 0,
    shipping_weight_fee: {
      actual_weight: 0,
      volumetric_weight: 0,
    },
    shipping_volume_fee: 0,
    shipping_volumetric_divisor: 0,
    shipping_zone_fee: {
      local: 0,
      provincial: 0,
      regional: 0,
      national: 0,
      international: 0,
    },
    shipping_delivery_type_fee: {
      regular: 0,
      express: 0,
      same_day: 0,
    },
    shipping_valuation: {
      percentage: 0,
      min_amount: 0,
      base_price: 0,
    },
    tax: 0,
    shipping_computation_type: 0,
    rate_per_km: 0,
    deliverFulfillmentFee: 0,
  };
  const form = useForm({
    initialValues: initialShippingSettings,
  });

  useEffect(() => {
    if (settingsData) {
      form.setValues({
        shipping_base_rate: settingsData.shipping_base_rate ?? 0,
        shipping_weight_fee: {
          actual_weight:
            settingsData.shipping_weight_fee?.actual_weight ??
            initialShippingSettings.shipping_weight_fee.actual_weight,
          volumetric_weight:
            settingsData.shipping_weight_fee?.volumetric_weight ??
            initialShippingSettings.shipping_weight_fee.volumetric_weight,
        },
        shipping_volumetric_divisor:
          settingsData.shipping_volumetric_divisor ?? 0,
        shipping_zone_fee: {
          local:
            settingsData.shipping_zone_fee?.local ??
            initialShippingSettings.shipping_zone_fee.local,
          provincial:
            settingsData.shipping_zone_fee?.provincial ??
            initialShippingSettings.shipping_zone_fee.provincial,
          regional:
            settingsData.shipping_zone_fee?.regional ??
            initialShippingSettings.shipping_zone_fee.regional,
          national:
            settingsData.shipping_zone_fee?.national ??
            initialShippingSettings.shipping_zone_fee.national,
          international:
            settingsData.shipping_zone_fee?.international ??
            initialShippingSettings.shipping_zone_fee.international,
        },
        shipping_delivery_type_fee: {
          regular:
            settingsData.shipping_delivery_type_fee?.regular ??
            initialShippingSettings.shipping_delivery_type_fee.regular,
          express:
            settingsData.shipping_delivery_type_fee?.express ??
            initialShippingSettings.shipping_delivery_type_fee.express,
          same_day:
            settingsData.shipping_delivery_type_fee?.same_day ??
            initialShippingSettings.shipping_delivery_type_fee.same_day,
        },
        shipping_valuation: {
          percentage:
            settingsData.shipping_valuation?.percentage ??
            initialShippingSettings.shipping_valuation.percentage,
          min_amount:
            settingsData.shipping_valuation?.min_amount ??
            initialShippingSettings.shipping_valuation.min_amount,
          base_price:
            settingsData.shipping_valuation?.base_price ??
            initialShippingSettings.shipping_valuation.base_price,
        },
        tax: settingsData.tax ?? 0,
        shipping_computation_type: settingsData.shipping_computation_type ?? 0,
        rate_per_km: settingsData.rate_per_km ?? 0,
        shipping_volume_fee: settingsData.shipping_volume_fee ?? 0,
        deliverFulfillmentFee: settingsData.deliverFulfillmentFee ?? 0,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsData]);

  const handleSubmit = (values: typeof form.values) => {
    if (!hasPermission(PermissionAdminModules.settings.update_shipping)) {
      errorNotification(
        'You do not have permission to update shipping settings.',
      );
      return;
    }
    console.log('Shipping Settings:', values);
    mutate(values, {
      onSuccess: () => {
        successNotification('Successfully updated shipping settings.');
      },
      onError: (err) => {
        errorNotification(
          `Something went wrong while updating shipping settings. ${(err as any)?.code ?? ''}`,
        );
      },
    });
  };
  return (
    <form onSubmit={form.onSubmit(handleSubmit)} style={{ width: '100%' }}>
      <Paper p={40} w={'100%'}>
        <Flex align="center" gap={10}>
          <Text size="md" fw={'600'}>
            Base
          </Text>
        </Flex>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="Base Rate"
              {...form.getInputProps('shipping_base_rate')}
              required
            />
          </Grid.Col>
        </Grid>
        <Flex align="center" gap={10} mt={'lg'}>
          <Text size="md" fw={'600'}>
            Weight Fee
          </Text>
        </Flex>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="Actual Weight Fee"
              {...form.getInputProps('shipping_weight_fee.actual_weight')}
              required
              rightSection="/kg"
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="Volumetric Weight Fee"
              {...form.getInputProps('shipping_weight_fee.volumetric_weight')}
              required
              rightSection="/kg"
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="Volumetric Divisor"
              {...form.getInputProps('shipping_volumetric_divisor')}
              required
            />
          </Grid.Col>
        </Grid>
      </Paper>
      <Paper p={40} w={'100%'} mt={'lg'}>
        <Flex align="center" gap={10}>
          <Text size="md" fw={'600'}>
            Zone Fee
          </Text>
          <Switch
            checked={form.values.shipping_computation_type === 0}
            onChange={() => {
              form.setFieldValue('shipping_computation_type', 0);
            }}
          />
        </Flex>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="Local"
              {...form.getInputProps('shipping_zone_fee.local')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="Provincial"
              {...form.getInputProps('shipping_zone_fee.provincial')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="Regional"
              {...form.getInputProps('shipping_zone_fee.regional')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="National"
              {...form.getInputProps('shipping_zone_fee.national')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="International"
              {...form.getInputProps('shipping_zone_fee.international')}
              required
            />
          </Grid.Col>
        </Grid>
        <Flex align="center" gap={10} mt={'lg'}>
          <Text size="md" fw={'600'}>
            Distance
          </Text>
          <Switch
            checked={form.values.shipping_computation_type === 1}
            onChange={() => {
              form.setFieldValue('shipping_computation_type', 1);
            }}
          />
        </Flex>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="Rate/km"
              {...form.getInputProps('rate_per_km')}
              required
            />
          </Grid.Col>
        </Grid>
      </Paper>
      <Paper p={40} w={'100%'} mt={'lg'}>
        <Flex align="center" gap={10}>
          <Text size="md" fw={'600'}>
            Delivery Type Fee
          </Text>
        </Flex>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="Regular"
              {...form.getInputProps('shipping_delivery_type_fee.regular')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="Express"
              {...form.getInputProps('shipping_delivery_type_fee.express')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="Same Day"
              {...form.getInputProps('shipping_delivery_type_fee.same_day')}
              required
            />
          </Grid.Col>
        </Grid>
        <Flex align="center" gap={10} mt={'lg'}>
          <Text size="md" fw={'600'}>
            Insurance Fee
          </Text>
        </Flex>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="Minimum Amount"
              {...form.getInputProps('shipping_valuation.min_amount')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="Percentage"
              {...form.getInputProps('shipping_valuation.percentage')}
              required
              rightSection="%"
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="Base Price"
              {...form.getInputProps('shipping_valuation.base_price')}
              required
            />
          </Grid.Col>
        </Grid>
        <Flex align="center" gap={10} mt={'lg'}>
          <Text size="md" fw={'600'}>
            Tax
          </Text>
        </Flex>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="Handling Fee"
              {...form.getInputProps('tax')}
              required
            />
          </Grid.Col>
        </Grid>
        <Flex align="center" gap={10} mt={'lg'}>
          <Text size="md" fw={'600'}>
            Delivery Fulfillment
          </Text>
        </Flex>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              label="Delivery Fulfillment Fee"
              {...form.getInputProps('deliverFulfillmentFee')}
              required
            />
          </Grid.Col>
        </Grid>
      </Paper>
      <Can I={PermissionAdminModules.settings.update_shipping}>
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

export default Shipping;
