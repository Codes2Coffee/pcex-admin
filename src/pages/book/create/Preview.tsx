import { PackageForm, ReceiverForm, SenderForm } from '@/types/values';
import { boxSizes, findPackageType, pouchSizes } from '@/utils/package';
import {
  Anchor,
  Divider,
  Flex,
  Group,
  Paper,
  Stack,
  Text,
} from '@mantine/core';
import { SelectedAddress } from './Create';
import { formatToPeso } from '@/utils/formatters';
import { useGet } from '@/hooks/react-query/react-query';
import { useEffect, useState } from 'react';
import { computePrice, PriceParams } from '@/utils';
import { SettingsData } from '@/types/settings';

interface PreviewProps {
  data: {
    step1: SenderForm;
    step2: ReceiverForm;
    step3: PackageForm;
  };
  onEdit: (step: number) => void;
  selectedAddress: SelectedAddress;
  setSenderEdit: React.Dispatch<React.SetStateAction<boolean>>;
  setReceiverEdit: React.Dispatch<React.SetStateAction<boolean>>;
}

function Preview({
  data,
  onEdit,
  selectedAddress,
  setReceiverEdit,
  setSenderEdit,
}: PreviewProps) {
  const step1 = data?.step1;
  const step2 = data?.step2;
  const step3 = data?.step3;
  const { data: hubSelect } = useGet('/admin/hub/select', ['getHubSelect']);
  const [selectedOrigin, setSelectedOrigin] = useState('');
  const [selectedDestination, setSelectedDestination] = useState('');
  const { data: settingsData } = useGet<SettingsData>('/admin/settings', [
    'getSettingsData',
  ]);

  useEffect(() => {
    if (hubSelect) {
      const origin = hubSelect.find(
        (hub: { name: string; _id: string }) => hub._id === step1.origin_hub,
      )?.name;
      setSelectedOrigin(origin);
      const destination = hubSelect.find(
        (hub: { name: string; _id: string }) =>
          hub._id === step2.destination_hub,
      )?.name;
      setSelectedDestination(destination);
    }
  }, [hubSelect]);

  const getVolumetricWeight = () => {
    if (step3.package.type === 'custom') {
      const weight =
        parseFloat(step3.custom_package_size.length) *
        parseFloat(step3.custom_package_size.width) *
        parseFloat(step3.custom_package_size.height);
      return weight;
    } else {
      const packageType = step3.package.type;

      const dimensions = settingsData?.[packageType];

      const weight = dimensions
        ? dimensions.length * dimensions.width * dimensions.height
        : 0; // Default to 0 if dimensions are undefined
      return weight;
    }
  };

  const pricePrams: PriceParams = {
    actualWeight: parseFloat(step3.package.weight),
    actualWeightFee: settingsData?.shipping_weight_fee?.actual_weight ?? 0,
    baseRate: settingsData?.shipping_base_rate ?? 0,
    computationType: settingsData?.shipping_computation_type ?? 0,
    deliveryTypeFee:
      settingsData?.shipping_delivery_type_fee[step3.delivery_type] ?? 0,
    // todo
    distanceKm: 100,
    handlingFee: settingsData?.tax ?? 0,
    ratePerKm: settingsData?.rate_per_km ?? 0,
    volumetricWeight: getVolumetricWeight(),
    volumeWeightFee: settingsData?.shipping_weight_fee?.volumetric_weight ?? 0,
    // todo
    zoneMultiplier: settingsData?.shipping_zone_fee?.national ?? 0,
  };

  const fee = computePrice(pricePrams);
  return (
    <Stack>
      <Flex align={'center'} gap={10}>
        <Text fw={500} size="lg">
          Sender
        </Text>
        <Anchor
          underline="always"
          onClick={() => {
            setSenderEdit(true);
            onEdit(0);
          }}
        >
          Edit
        </Anchor>
      </Flex>
      <Paper shadow="sm" p={20}>
        <Stack>
          {/* {Object.entries(data.step1 || {}).map(
            ([key, value]: any, index) =>
              value && (
                <Flex key={index} justify="space-between">
                  <Text c="gray">{formatKey(key)}:</Text>
                  <Text>
                    {typeof value !== 'object'
                      ? value
                      : value.sender_address.brgy_name ||
                        value.city_name ||
                        value.province_name ||
                        value.region_name}
                  </Text>
                </Flex>
              ),
          )} */}
          {selectedOrigin && (
            <Flex justify="space-between">
              <Text c="gray">Origin:</Text>
              <Text>{selectedOrigin}</Text>
            </Flex>
          )}
          <Flex justify="space-between">
            <Text c="gray">First Name:</Text>
            <Text>{step1?.sender.first_name ?? ''}</Text>
          </Flex>
          {step1?.sender.middle_name && (
            <Flex justify="space-between">
              <Text c="gray">Middle Name:</Text>
              <Text>{step1?.sender.middle_name}</Text>
            </Flex>
          )}
          <Flex justify="space-between">
            <Text c="gray">Last Name:</Text>
            <Text>{step1?.sender.last_name ?? ''}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text c="gray">Mobile Number:</Text>
            <Text>{step1?.sender.phone ?? ''}</Text>
          </Flex>
          {step1?.sender.email && (
            <Flex justify="space-between">
              <Text c="gray">Email:</Text>
              <Text>{step1?.sender.email}</Text>
            </Flex>
          )}
          <Flex justify="space-between">
            <Text c="gray">Address Line:</Text>
            <Text>{step1?.sender_address.addressLine ?? ''}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text c="gray">Barangay:</Text>
            <Text>{selectedAddress.sender.barangay}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text c="gray">City/Municipality:</Text>
            <Text>{selectedAddress.sender.city}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text c="gray">Province:</Text>
            <Text>{selectedAddress.sender.province}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text c="gray">Region:</Text>
            <Text>{selectedAddress.sender.region}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text c="gray">Postal Code:</Text>
            <Text>{step1?.sender_address.postal_code ?? ''}</Text>
          </Flex>
        </Stack>
      </Paper>
      <Flex align={'center'} gap={10}>
        <Text fw={500} size="lg">
          Receiver
        </Text>
        <Anchor
          underline="always"
          onClick={() => {
            onEdit(1);
            setReceiverEdit(true);
          }}
        >
          Edit
        </Anchor>
      </Flex>
      <Paper shadow="sm" p={20}>
        <Stack>
          {selectedDestination && (
            <Flex justify="space-between">
              <Text c="gray">Destination:</Text>
              <Text>{selectedDestination}</Text>
            </Flex>
          )}

          <Flex justify="space-between">
            <Text c="gray">First Name:</Text>
            <Text>{step2?.receiver.first_name ?? ''}</Text>
          </Flex>
          {step2?.receiver.middle_name && (
            <Flex justify="space-between">
              <Text c="gray">Middle Name:</Text>
              <Text>{step2?.receiver.middle_name}</Text>
            </Flex>
          )}
          <Flex justify="space-between">
            <Text c="gray">Last Name:</Text>
            <Text>{step2?.receiver.last_name ?? ''}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text c="gray">Mobile Number:</Text>
            <Text>{step2?.receiver.phone ?? ''}</Text>
          </Flex>
          {step2?.receiver.email && (
            <Flex justify="space-between">
              <Text c="gray">Email:</Text>
              <Text>{step2?.receiver.email}</Text>
            </Flex>
          )}
          <Flex justify="space-between">
            <Text c="gray">Address Line:</Text>
            <Text>{step2?.receiver_address.addressLine ?? ''}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text c="gray">Barangay:</Text>
            <Text>{selectedAddress.receiver.barangay}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text c="gray">City/Municipality:</Text>
            <Text>{selectedAddress.receiver.city}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text c="gray">Province:</Text>
            <Text>{selectedAddress.receiver.province}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text c="gray">Region:</Text>
            <Text>{selectedAddress.receiver.region}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text c="gray">Postal Code:</Text>
            <Text>{step2?.receiver_address.postal_code ?? ''}</Text>
          </Flex>
        </Stack>
      </Paper>
      <Flex align={'center'} gap={10}>
        <Text fw={500} size="lg">
          Package
        </Text>
        <Anchor underline="always" onClick={() => onEdit(2)}>
          Edit
        </Anchor>
      </Flex>
      <Paper shadow="sm" p={20}>
        <Stack>
          <Flex justify="space-between">
            <Text c="gray">Package Type:</Text>
            <Text autoCapitalize="on">
              {findPackageType(pouchSizes, boxSizes, step3?.package.type).type}
            </Text>
          </Flex>
          <Flex justify="space-between">
            <Text c="gray">Package Size:</Text>
            {step3?.package.type === 'custom' ? (
              <Text autoCapitalize="on">
                {step3.custom_package_size.length +
                  ' X ' +
                  step3.custom_package_size.width +
                  ' X ' +
                  step3.custom_package_size.height}
              </Text>
            ) : (
              <Text autoCapitalize="on">
                {
                  findPackageType(pouchSizes, boxSizes, step3?.package.type)
                    .label
                }
              </Text>
            )}
          </Flex>
          <Flex justify="space-between">
            <Text c="gray">Item Value:</Text>
            <Text>{step3?.item.value ?? ''}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text c="gray">Item Description:</Text>
            <Text>{step3?.item.description ?? ''}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text c="gray">Payment Type:</Text>
            <Text>
              {step3?.payment.type === '0'
                ? 'Regular'
                : 'Cash on Delivery (COD)'}
            </Text>
          </Flex>
          {step3.payment.type === '1' && (
            <>
              <Flex justify="space-between">
                <Text c="gray">Payment Method:</Text>
                <Text>
                  {step3?.payment.bank_type === '0' ? 'Ewallet' : 'Bank'}
                </Text>
              </Flex>
              <Flex justify="space-between">
                <Text c="gray">
                  {step3?.payment.bank_type === '0' ? 'Ewallet:' : 'Bank:'}
                </Text>
                <Text>{step3?.payment.bank}</Text>
              </Flex>
              <Flex justify="space-between">
                <Text c="gray">Account Name:</Text>
                <Text>{step3?.payment.account_name}</Text>
              </Flex>
              <Flex justify="space-between">
                <Text c="gray">Account Number:</Text>
                <Text>{step3?.payment.account_number}</Text>
              </Flex>
              <Flex justify="space-between">
                <Text c="gray">Amount:</Text>
                <Text>{formatToPeso(step3?.payment.amount)}</Text>
              </Flex>
            </>
          )}
        </Stack>
      </Paper>
      <Group justify="flex-end">
        <Stack w={'70%'} maw={'100%'}>
          <Flex justify={'space-between'} w={'100%'}>
            <Text fw={600} c={'phBlue.9'}>
              Discount:
            </Text>
            <Text c={'phBlue.9'}>0</Text>
          </Flex>
          <Flex justify={'space-between'} w={'100%'}>
            <Text fw={600}>Sub Total:</Text>
            <Text>{formatToPeso(fee.subTotal)}</Text>
          </Flex>
          <Flex justify={'space-between'} w={'100%'}>
            <Text fw={600}>Additional Fee:</Text>
            <Text>{formatToPeso(0)}</Text>
          </Flex>
          <Flex justify={'space-between'} w={'100%'}>
            <Text fw={600}>Handling Fee:</Text>
            <Text>{formatToPeso(settingsData?.tax ?? 0)}</Text>
          </Flex>
          <Flex justify={'space-between'} w={'100%'}>
            <Text fw={600}>Delivery Type Fee ({step3.delivery_type}):</Text>
            <Text>
              {formatToPeso(
                settingsData?.shipping_delivery_type_fee[step3.delivery_type] ??
                  0,
              )}
            </Text>
          </Flex>
          <Divider />
          <Flex justify={'space-between'} w={'100%'}>
            <Text fw={700} size="lg">
              Grand Total:
            </Text>
            <Text fw={600} size="lg">
              {formatToPeso(fee.grandTotal)}
            </Text>
          </Flex>
        </Stack>
      </Group>
      <Divider />
    </Stack>
  );
}

export default Preview;
