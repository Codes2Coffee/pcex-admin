import { PackageForm } from '@/types/values';
import {
  pouchSizes,
  boxSizes,
  packageTypes,
  paymentType,
  findPackageType,
} from '@/utils/package';
import { Grid, Select, Stack, Switch, Text, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useEffect, useState } from 'react';

interface Props {
  data: PackageForm;
  onSubmit: (values: any) => void;
  edit?: string;
  parcelData?: any;
}

function Package({ data, onSubmit, edit, parcelData }: Props) {
  const form = useForm<PackageForm>({
    initialValues: data || {
      custom_package_size: {
        height: '',
        length: '',
        width: '',
      },
      delivery_type: 'regular',
      item: {
        description: '',
        value: '',
      },
      nextHub: '',
      package: {
        type: '',
        weight: '',
      },
      payment: {
        type: '',
        amount: '',
        bank: '',
        account_name: '',
        account_number: '',
        bank_type: '',
      },
      with_insurance: false,
    },
  });

  const [packageType, setPackageType] = useState(
    findPackageType(pouchSizes, boxSizes, form.values.package.type).type,
  );
  useEffect(() => {
    if (edit && parcelData && packageType && packageType === 'custom') {
      const customSize = parcelData.custom_package_size ?? {
        height: '',
        length: '',
        width: '',
      };

      form.setFieldValue(
        'custom_package_size.height',
        customSize.height?.toString() ?? '',
      );
      form.setFieldValue(
        'custom_package_size.length',
        customSize.length?.toString() ?? '',
      );
      form.setFieldValue(
        'custom_package_size.width',
        customSize.width?.toString() ?? '',
      );
    }
  }, [edit, parcelData, packageType]);
  useEffect(() => {
    if (edit && parcelData) {
      form.setFieldValue('delivery_type', parcelData.delivery_type);
      form.setFieldValue('item', {
        ...parcelData.item,
        value: parcelData.item.value?.toString(),
      });
      form.setFieldValue('package', {
        ...parcelData.package,
        weight: parcelData.package.weight?.toString(),
      });
      setPackageType(
        packageTypes.find((type) =>
          parcelData.package.type.includes(type.value),
        )?.value ?? '',
      );
      form.setFieldValue('payment.type', parcelData.payment.type?.toString());
      form.setFieldValue(
        'payment.amount',
        parcelData.payment.amount?.toString(),
      );
      form.setFieldValue(
        'payment.who_pays',
        parcelData.payment.who_pays ?? 'sender',
      );
      // form.setFieldValue(
      //   'payment.bank_type',
      //   parcelData.payment.bank_type?.toString(),
      // );
      // form.setFieldValue(
      //   'payment.account_name',
      //   parcelData.payment.account_name,
      // );
      // form.setFieldValue(
      //   'payment.account_number',
      //   parcelData.payment.account_number,
      // );
      // form.setFieldValue('payment.bank', parcelData.payment.bank);
      form.setFieldValue('with_insurance', parcelData.with_insurance ?? false);
      form.setFieldValue(
        'fulfillment_method',
        parcelData.fulfillment_method ?? 'pickup',
      );
    }
  }, [edit, parcelData]);

  useEffect(() => {
    if (packageType !== 'custom') {
      form.setFieldValue('custom_package_size', {
        length: '',
        width: '',
        height: '',
      });
    }
  }, [packageType]);
  const renderSize = () => {
    switch (packageType) {
      case 'pouch':
        return (
          <>
            <Grid.Col span={12}>
              <Select
                allowDeselect={false}
                searchable
                label="Size"
                placeholder="Select Size"
                data={pouchSizes}
                {...form.getInputProps('package.type')}
              />
            </Grid.Col>
          </>
        );
      case 'box':
        return (
          <>
            <Grid.Col span={12}>
              <Select
                allowDeselect={false}
                searchable
                label="Size"
                placeholder="Select Size"
                data={boxSizes}
                {...form.getInputProps('package.type')}
              />
            </Grid.Col>
          </>
        );
      case 'custom':
        return (
          <>
            <Grid.Col span={6}>
              <TextInput
                type="number"
                label="Length"
                required
                placeholder="Enter Length"
                rightSection={'cm'}
                {...form.getInputProps('custom_package_size.length')}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput
                type="number"
                label="Width"
                rightSection={'cm'}
                required
                placeholder="Enter Width"
                {...form.getInputProps('custom_package_size.width')}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput
                type="number"
                rightSection={'cm'}
                label="Heigth"
                required
                placeholder="Enter Heigth"
                {...form.getInputProps('custom_package_size.height')}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput
                type="number"
                label="Declared Weight"
                rightSection={'kg'}
                required
                placeholder="Enter Weight"
                {...form.getInputProps('package.weight')}
              />
            </Grid.Col>
          </>
        );

      default:
        break;
    }
  };
  return (
    <form id="step-3-form" onSubmit={form.onSubmit(onSubmit)}>
      <Stack>
        <Grid>
          <Grid.Col span={12}>
            <Select
              label="Package type"
              placeholder="Select Package type"
              data={packageTypes}
              searchable
              allowDeselect={false}
              value={packageType}
              onChange={(e) => {
                setPackageType(e ?? '');
                if (e === 'custom') {
                  form.setFieldValue('package.type', e);
                }
              }}
              required
            />
          </Grid.Col>
          {renderSize()}
          <Grid.Col span={12}>
            <TextInput
              required
              label="Package Description"
              placeholder="Enter Package Description"
              {...form.getInputProps('item.description')}
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <Text>Declared Value</Text>
          </Grid.Col>
          <Grid.Col span={6}>
            <TextInput
              required
              label="Value"
              placeholder="Enter Item Value"
              type="number"
              {...form.getInputProps('item.value')}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <TextInput
              disabled
              label="Valuation Charge"
              placeholder=""
              type="number"
              {...form.getInputProps('charge')}
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <Select
              required
              label="Payment Type"
              placeholder="Select Payment Type"
              data={paymentType}
              searchable
              allowDeselect={false}
              {...form.getInputProps('payment.type')}
            />
          </Grid.Col>
          {form.values.payment.type === '1' && (
            <>
              <Grid.Col span={12}>
                <TextInput
                  required
                  label="COD Amount"
                  placeholder="Enter COD Amount"
                  type="number"
                  {...form.getInputProps('payment.amount')}
                />
              </Grid.Col>
              {/* <Grid.Col span={12}>
                <Select
                  searchable
                  allowDeselect={false}
                  required
                  label="Payment Method"
                  placeholder="Select Payment Method"
                  data={paymentMethod}
                  {...form.getInputProps('payment.bank_type')}
                />
              </Grid.Col>
              {form.values.payment.bank_type === '1' ? (
                <>
                  <Grid.Col span={12}>
                    <Select
                      searchable
                      allowDeselect={false}
                      required
                      label="Bank"
                      placeholder="Select Bank"
                      data={banks}
                      {...form.getInputProps('payment.bank')}
                    />
                  </Grid.Col>
                </>
              ) : (
                <>
                  <Grid.Col span={12}>
                    <Select
                      searchable
                      allowDeselect={false}
                      required
                      label="Ewallet"
                      placeholder="Select Ewallet"
                      data={ewallets}
                      {...form.getInputProps('payment.bank')}
                    />
                  </Grid.Col>
                </>
              )}
              {form.values.payment.bank === 'Others (Please Specify)' && (
                <Grid.Col span={12}>
                  <TextInput
                    required
                    label="Bank/Ewallet Name"
                    placeholder="Enter Bank/Ewallet Name"
                    {...form.getInputProps('payment.bank')}
                  />
                </Grid.Col>
              )}
              <Grid.Col span={6}>
                <TextInput
                  required
                  label="Account Name"
                  placeholder="Enter Account Name"
                  {...form.getInputProps('payment.account_name')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  required
                  label="Account Number"
                  placeholder="Enter Account Number"
                  {...form.getInputProps('payment.account_number')}
                  type="number"
                />
              </Grid.Col> */}
            </>
          )}

          {/* <Grid.Col span={12}>
            <Select
              searchable
              allowDeselect={false}
              required
              label="Delivery Type"
              placeholder="Select Delivery Type"
              data={deliveryType}
              {...form.getInputProps('delivery_type')}
            />
          </Grid.Col> */}
          <Grid.Col span={12}>
            <Select
              searchable
              allowDeselect={false}
              required
              label="Who Pays Shipping"
              placeholder="Select Who Pays Shipping"
              data={[
                { label: 'Sender', value: 'sender' },
                { label: 'Receiver', value: 'receiver' },
              ]}
              {...form.getInputProps('payment.who_pays')}
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <Select
              searchable
              allowDeselect={false}
              required
              label="Fulfillment Method"
              placeholder="Select Fulfillment Method"
              data={[
                { label: 'Pickup', value: 'pickup' },
                { label: 'Deliver', value: 'delivery' },
              ]}
              {...form.getInputProps('fulfillment_method')}
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <Switch
              label="Claim Insurance"
              checked={form.values.with_insurance}
              onChange={(e) =>
                form.setFieldValue('with_insurance', e.currentTarget.checked)
              }
            />
          </Grid.Col>
        </Grid>
      </Stack>
    </form>
  );
}

export default Package;
