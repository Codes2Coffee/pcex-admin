import { useGet } from '@/hooks/react-query/react-query';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import {
  Button,
  Grid,
  Group,
  NumberInput,
  Paper,
  Stack,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import React from 'react';

function Settings() {
  useDashboardSelector('settings');
  const { data: settingsData } = useGet('/admin/settings', ['getSettings']);
  console.log(settingsData);
  const initialShippingSettings = {
    shipping_base_rate: 1,
    shipping_weight_fee: {
      actual_weight: 1,
      volumetric_weight: 1,
    },
    shipping_volume_fee: 2,
    shipping_volumetric_divisor: 1,
    shipping_zone_multiplier_fee: 0,
    shipping_zone_fee: {
      local: 1,
      provincial: 1,
      regional: 1,
      national: 1,
      international: 1,
    },
    shipping_delivery_type_fee: {
      regular: 0,
      express: 2,
      same_day: 3,
    },
    shipping_valuation: {
      percentage: 1,
      min_amount: 2,
      base_price: 3,
    },
    tax: 1,
  };

  const initialPackageSizes = {
    pouch_sm: { length: 12, width: 44, height: 2 },
    pouch_md: { length: 0, width: 0, height: 0 },
    pouch_lg: { length: 0, width: 0, height: 0 },
    pouch_xl: { length: 0, width: 0, height: 0 },
    box_sm: { length: 0, width: 0, height: 0 },
    box_md: { length: 0, width: 0, height: 0 },
    box_lg: { length: 0, width: 0, height: 0 },
    box_xl: { length: 0, width: 0, height: 0 },
  };

  // Form for shipping settings
  const shippingForm = useForm({
    initialValues: initialShippingSettings,
  });

  // Form for package sizes
  const packageForm = useForm({
    initialValues: initialPackageSizes,
  });

  // Handle shipping settings form submission
  const handleShippingSubmit = (values: typeof shippingForm.values) => {
    console.log('Shipping Settings:', values);
    // Call your POST API here
    alert('Shipping settings updated successfully!');
  };

  // Handle package sizes form submission
  const handlePackageSubmit = (values: typeof packageForm.values) => {
    console.log('Package Sizes:', values);
    // Call your POST API here
    alert('Package sizes updated successfully!');
  };
  return (
    <Stack align="flex-start" mt={'md'}>
      {/* Shipping Settings Form */}
      <Paper p="md" shadow="sm" mb="lg">
        <Title order={4} mb="md">
          Shipping
        </Title>
        <form onSubmit={shippingForm.onSubmit(handleShippingSubmit)}>
          <Grid>
            {/* Shipping Base Rate */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <NumberInput
                label="Base Rate"
                {...shippingForm.getInputProps('shipping_base_rate')}
              />
            </Grid.Col>

            {/* Shipping Weight Fee */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <NumberInput
                label="Actual Weight Fee"
                {...shippingForm.getInputProps(
                  'shipping_weight_fee.actual_weight',
                )}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <NumberInput
                label="Volumetric Weight Fee"
                {...shippingForm.getInputProps(
                  'shipping_weight_fee.volumetric_weight',
                )}
              />
            </Grid.Col>

            {/* Shipping Volume Fee */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <NumberInput
                label="Volume Fee"
                {...shippingForm.getInputProps('shipping_volume_fee')}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <NumberInput
                label="Volumetric Divisor"
                {...shippingForm.getInputProps('shipping_volumetric_divisor')}
              />
            </Grid.Col>

            {/* Shipping Zone Fee */}
            {Object.entries(shippingForm.values.shipping_zone_fee).map(
              ([zone]) => (
                <Grid.Col key={zone} span={{ base: 12, md: 6 }}>
                  <NumberInput
                    label={`${zone.charAt(0).toUpperCase() + zone.slice(1)} Fee`}
                    {...shippingForm.getInputProps(`shipping_zone_fee.${zone}`)}
                  />
                </Grid.Col>
              ),
            )}

            {/* Shipping Delivery Type Fee */}
            {Object.entries(shippingForm.values.shipping_delivery_type_fee).map(
              ([type]) => (
                <Grid.Col key={type} span={{ base: 12, md: 6 }}>
                  <NumberInput
                    label={`${type.charAt(0).toUpperCase() + type.slice(1)} Fee`}
                    {...shippingForm.getInputProps(
                      `shipping_delivery_type_fee.${type}`,
                    )}
                  />
                </Grid.Col>
              ),
            )}

            {/* Shipping Valuation */}
            {Object.entries(shippingForm.values.shipping_valuation).map(
              ([key]) => (
                <Grid.Col key={key} span={{ base: 12, md: 6 }}>
                  <NumberInput
                    label={`${key.charAt(0).toUpperCase() + key.slice(1)}`}
                    {...shippingForm.getInputProps(`shipping_valuation.${key}`)}
                  />
                </Grid.Col>
              ),
            )}

            {/* Tax */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <NumberInput
                label="Tax Percentage"
                {...shippingForm.getInputProps('tax')}
              />
            </Grid.Col>
          </Grid>

          {/* Submit Button */}
          <Group justify="center" mt="xl">
            <Button type="submit">Save</Button>
          </Group>
        </form>
      </Paper>

      {/* Package Sizes Form */}
      <Paper p="md" shadow="sm" mb="lg">
        <Title order={4} mb="md">
          Package Sizes
        </Title>
        <form onSubmit={packageForm.onSubmit(handlePackageSubmit)}>
          <Grid justify="flex-start" align="start">
            {Object.entries(packageForm.values).map(
              ([packageType, dimensions]) => (
                <React.Fragment key={packageType}>
                  {/* Title should take full width but align to the start */}
                  <Grid.Col
                    span={12}
                    mt={'md'}
                    style={{ display: 'flex', alignItems: 'flex-start' }}
                  >
                    <Title order={5}>
                      {packageType.replace('_', ' ').toUpperCase()}
                    </Title>
                  </Grid.Col>
                  {/* Inputs */}
                  {Object.keys(dimensions).map((dimension) => (
                    <Grid.Col key={dimension} span={{ base: 12, md: 4 }}>
                      <NumberInput
                        label={`${dimension.charAt(0).toUpperCase() + dimension.slice(1)}`}
                        {...packageForm.getInputProps(
                          `${packageType}.${dimension}`,
                        )}
                      />
                    </Grid.Col>
                  ))}
                </React.Fragment>
              ),
            )}
          </Grid>

          {/* Submit Button */}
          <Group justify="center" mt="lg">
            <Button type="submit">Save</Button>
          </Group>
        </form>
      </Paper>
    </Stack>
  );
}

export default Settings;
