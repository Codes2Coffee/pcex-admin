import BlueButton from '@/components/BlueButton';
import { errorNotification, successNotification } from '@/helpers/notification';
import { usePost } from '@/hooks/react-query/react-query';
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
  };
  const form = useForm({
    initialValues: initialShippingSettings,
  });

  useEffect(() => {
    if (settingsData) {
      form.setFieldValue(
        'shipping_base_rate',
        settingsData.shipping_base_rate ?? 0,
      );
      form.setFieldValue(
        'shipping_weight_fee',
        settingsData.shipping_weight_fee,
      );
      form.setFieldValue(
        'shipping_volumetric_divisor',
        settingsData.shipping_volumetric_divisor,
      );
      form.setFieldValue('shipping_zone_fee', settingsData.shipping_zone_fee);
      form.setFieldValue(
        'shipping_delivery_type_fee',
        settingsData.shipping_delivery_type_fee,
      );
      form.setFieldValue('shipping_valuation', settingsData.shipping_valuation);
      form.setFieldValue('tax', settingsData.tax);
      form.setFieldValue(
        'shipping_computation_type',
        settingsData.shipping_computation_type,
      );
      form.setFieldValue('rate_per_km', settingsData.rate_per_km);
    }
  }, [settingsData]);

  const handleSubmit = (values: typeof form.values) => {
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
      </Paper>
      <Paper p={40} w={'100%'} mt={'lg'}>
        <Flex align="center" gap={10}>
          <Text size="md" fw={'600'}>
            Calculations
          </Text>
        </Flex>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput rightSection={'%'} label="Receiving Hub" />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput rightSection={'%'} label="Contingency" />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput rightSection={'%'} label="Service Fee" />
          </Grid.Col>
        </Grid>
      </Paper>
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
    </form>
  );
}

export default Shipping;
