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
  LoadingOverlay,
} from '@mantine/core';
import { SelectedAddress } from './Create';
import { formatToPeso } from '@/utils/formatters';
import { useGet, usePost } from '@/hooks/react-query/react-query';
import { useEffect, useState, useMemo, useRef } from 'react';
import {
  IconFlag3Filled,
  IconMapPinFilled,
  IconPointFilled,
} from '@tabler/icons-react';
import { errorNotification } from '@/helpers/notification';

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

  //
  const hasFetchedPreview = useRef(false);
  const [calculation, setCalculation] = useState<any>();
  //
  const { data: destinationData, isLoading: destinationLoading } = useGet(
    `/admin/hub/${step2.destination_hub}`,
    ['getDestinationHub', step2.destination_hub],
    undefined,
    !!step2.destination_hub,
  );
  const { data: originData, isLoading: originLoading } = useGet(
    `/admin/hub/${step1.origin_hub}`,
    ['getDestinationHub', step1.origin_hub],
    undefined,
    !!step1.origin_hub,
  );
  //
  const previewRequestData = useMemo(() => {
    const mergedData = {
      ...step1,
      ...step2,
      ...step3,
    };

    const {
      custom_package_size,
      package: pkg,
      sender,
      receiver,
      item,
      payment,
      destination_hub,
      ...newData
    } = mergedData;

    const { email: receiverEmail, ...newReceiver } = receiver || {};
    const { email: senderEmail, ...newSender } = sender || {};

    const {
      account_name,
      account_number,
      amount,
      bank,
      bank_type,
      type,
      ...newPaymentValues
    }: any = payment;

    const paymentData = {
      ...newPaymentValues,
      type: type ? parseInt(type) : undefined,
    };

    if (type === '1') {
      paymentData.account_name = account_name;
      paymentData.account_number = account_number;
      paymentData.amount = amount ? parseFloat(amount) : 0;
      paymentData.bank = bank;
      paymentData.bank_type = bank_type ? parseInt(bank_type) : undefined;
    }

    return {
      ...newData,
      origin_hub: originData?._id,
      package: {
        ...pkg,
        weight: pkg?.weight ? parseFloat(pkg.weight) : 0,
      },
      ...(pkg?.type === 'custom' &&
        custom_package_size && {
          custom_package_size: {
            length: custom_package_size.length
              ? parseFloat(custom_package_size.length)
              : 0,
            width: custom_package_size.width
              ? parseFloat(custom_package_size.width)
              : 0,
            height: custom_package_size.height
              ? parseFloat(custom_package_size.height)
              : 0,
          },
        }),
      item: {
        ...item,
        value: item?.value ? parseFloat(item.value) : 0,
      },
      payment: paymentData,
      sender: {
        ...newSender,
        ...(senderEmail ? { email: senderEmail } : {}),
      },
      receiver: {
        ...newReceiver,
        ...(receiverEmail ? { email: receiverEmail } : {}),
      },
      destination_hub: destination_hub,
    };
  }, [step1, step2, step3, originData]);

  // Preview data mutation
  const { mutate: getPreview, isPending: previewLoading } = usePost(
    '/admin/parcel/shipping/preview',
  );

  useEffect(() => {
    if (
      !hasFetchedPreview.current &&
      previewRequestData &&
      Object.keys(previewRequestData).length > 0 &&
      originData &&
      !originLoading
    ) {
      getPreview(previewRequestData, {
        onSuccess: (data) => {
          hasFetchedPreview.current = true;
          setCalculation(data);
        },
        onError: (error) => {
          console.error('Preview error:', error);
          errorNotification(
            'Something went wrong while fetching calculations.',
          );
        },
      });
    }
  }, [previewRequestData, getPreview, originData]);

  const { data: settingsData, isLoading: settingsLoading } = useGet(
    '/admin/settings',
    ['getSettingsData'],
  );

  // Render sections
  const renderPersonSection = (
    person: any,
    address: any,
    type: 'sender' | 'receiver',
  ) => (
    <Paper shadow="sm" p={20}>
      <Stack>
        <Flex justify="space-between">
          <Text c="gray">First Name:</Text>
          <Text>{person?.first_name ?? ''}</Text>
        </Flex>
        {person?.middle_name && (
          <Flex justify="space-between">
            <Text c="gray">Middle Name:</Text>
            <Text>{person?.middle_name}</Text>
          </Flex>
        )}
        <Flex justify="space-between">
          <Text c="gray">Last Name:</Text>
          <Text>{person?.last_name ?? ''}</Text>
        </Flex>
        <Flex justify="space-between">
          <Text c="gray">Mobile Number:</Text>
          <Text>{person?.phone ?? ''}</Text>
        </Flex>
        {person?.email && (
          <Flex justify="space-between">
            <Text c="gray">Email:</Text>
            <Text>{person?.email}</Text>
          </Flex>
        )}
        <Flex justify="space-between">
          <Text c="gray">Address Line:</Text>
          <Text>{address?.addressLine ?? ''}</Text>
        </Flex>
        <Flex justify="space-between">
          <Text c="gray">Barangay:</Text>
          <Text>{selectedAddress[type].barangay}</Text>
        </Flex>
        <Flex justify="space-between">
          <Text c="gray">City/Municipality:</Text>
          <Text>{selectedAddress[type].city}</Text>
        </Flex>
        <Flex justify="space-between">
          <Text c="gray">Province:</Text>
          <Text>{selectedAddress[type].province}</Text>
        </Flex>
        <Flex justify="space-between">
          <Text c="gray">Region:</Text>
          <Text>{selectedAddress[type].region}</Text>
        </Flex>
        <Flex justify="space-between">
          <Text c="gray">Postal Code:</Text>
          <Text>{address?.postal_code ?? ''}</Text>
        </Flex>
      </Stack>
    </Paper>
  );

  return (
    <Stack pos="relative">
      <LoadingOverlay
        visible={
          destinationLoading ||
          originLoading ||
          settingsLoading ||
          previewLoading
        }
        zIndex={1000}
        overlayProps={{ radius: 'sm', blur: 2 }}
        loaderProps={{ color: 'phBlue.9', type: 'bars' }}
      />

      {/* Horizontal */}
      {/* <Flex my={20} align={'center'} justify={'space-between'} gap={10}>
        <Flex align="center" gap={10}>
          <IconMapPinFilled color="blue" size={20} />
          <Text fw={600}>{currentUser?.hub?.name}</Text>
        </Flex>

        <Divider variant="dashed" w={'70%'} />

        <Flex align="center" gap={10}>
          <IconFlag3Filled color="red" size={20} />
          <Text fw={600}>{destinationData?.name}</Text>
        </Flex>
      </Flex> */}

      {/* Vertical */}
      <Stack my={20} gap={4}>
        <Flex align="center" gap={10}>
          <IconMapPinFilled color="blue" size={20} />
          <Text fw={600}>{originData?.name}</Text>
        </Flex>
        <Flex ml={5} direction="column" gap={2}>
          <IconPointFilled size={8} color="gray" />
          <IconPointFilled size={8} color="gray" />
          <IconPointFilled size={8} color="gray" />
        </Flex>
        <Flex align="center" gap={10}>
          <IconFlag3Filled color="red" size={20} />
          <Text fw={600}>{destinationData?.name}</Text>
        </Flex>
      </Stack>

      {/* Sender Section */}
      <Flex align="center" gap={10}>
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
      {renderPersonSection(step1?.sender, step1?.sender_address, 'sender')}
      {/* Receiver Section */}
      <Flex align="center" gap={10}>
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
      {renderPersonSection(
        step2?.receiver,
        step2?.receiver_address,
        'receiver',
      )}
      {/* Package Section */}
      <Flex align="center" gap={10}>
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
                {`${step3.custom_package_size.length} × ${step3.custom_package_size.width} × ${step3.custom_package_size.height}`}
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
          <Flex justify="space-between">
            <Text c="gray">Who Pays Shipping:</Text>
            <Text tt={'capitalize'}>{step3?.payment.who_pays}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text c="gray">Fulfillment Method:</Text>
            <Text tt={'capitalize'}>{step3?.fulfillment_method}</Text>
          </Flex>
          {step3.payment.type === '1' && (
            <>
              {/* <Flex justify="space-between">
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
              </Flex> */}
              <Flex justify="space-between">
                <Text c="gray">COD Amount:</Text>
                <Text>{formatToPeso(step3?.payment.amount)}</Text>
              </Flex>
            </>
          )}
          {step3.with_insurance && (
            <Flex justify="flex-end">
              <Text>(Insurance Claimed)</Text>
            </Flex>
          )}
        </Stack>
      </Paper>
      <Divider />
      {/* Pricing Summary */}
      <Group justify="flex-end">
        <Stack w={'70%'} maw={'100%'}>
          {/* {routeData && (
            <>
              <Flex justify="space-between" w="100%">
                <Text fw={600} c="phBlue.9">
                  Distance:
                </Text>
                <Text c="phBlue.9">{routeData.distance.toFixed(2)} km</Text>
              </Flex>
              <Flex justify="space-between" w="100%">
                <Text fw={600} c="phBlue.9">
                  Estimated Duration:
                </Text>
                <Text c="phBlue.9">{routeData.duration}</Text>
              </Flex>
            </>
          )} */}
          <Flex justify={'space-between'} w={'100%'}>
            <Text fw={600} c={'phBlue.9'}>
              Discount:
            </Text>
            <Text c={'phBlue.9'}>
              {formatToPeso(calculation?.discount ?? 0)}
            </Text>
          </Flex>
          <Flex justify={'space-between'} w={'100%'}>
            <Text fw={600}>Sub Total:</Text>
            <Text>{formatToPeso(calculation?.amount ?? 0)}</Text>
          </Flex>
          {calculation?.valuation > 0 && (
            <Flex justify={'space-between'} w={'100%'}>
              <Text fw={600}>Insurance:</Text>
              <Text>{formatToPeso(calculation?.valuation ?? 0)}</Text>
            </Flex>
          )}

          <Flex justify={'space-between'} w={'100%'}>
            <Text fw={600}>Handling Fee:</Text>
            <Text>{formatToPeso(settingsData?.tax ?? 0)}</Text>
          </Flex>
          <Flex justify={'space-between'} w={'100%'}>
            <Text fw={600}>Delivery Type Fee ({step3.delivery_type}):</Text>
            <Text>
              {formatToPeso(
                settingsData?.shipping_delivery_type_fee?.[
                  step3.delivery_type
                ] ?? 0,
              )}
            </Text>
          </Flex>
          <Divider />
          <Flex justify={'space-between'} w={'100%'}>
            <Text fw={700} size="lg">
              Grand Total:
            </Text>
            <Text fw={600} size="lg">
              {formatToPeso(calculation?.total ?? 0)}
            </Text>
          </Flex>
        </Stack>
      </Group>
      <Divider />
    </Stack>
  );
}

export default Preview;
