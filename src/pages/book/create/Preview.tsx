import { Libraries, useJsApiLoader } from '@react-google-maps/api';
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
import {
  computePrice,
  getShippingZone,
  getZoneMultiplier,
  PriceParams,
} from '@/utils';
import { useGet } from '@/hooks/react-query/react-query';
import { useEffect, useState, useMemo } from 'react';
import {
  IconFlag3Filled,
  IconMapPinFilled,
  IconPointFilled,
} from '@tabler/icons-react';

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

const libraries: Libraries = ['places', 'maps'] as const;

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

  // Load Google Maps API
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAP_API_KEY,
    libraries,
  });

  // State for route calculation
  const [routeData, setRouteData] = useState<{
    distance: number;
    duration: string;
  } | null>(null);
  const [isRouteLoading, setIsRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [shippingZone, setShippingZone] = useState('');

  const { data: settingsData, isLoading: settingsLoading } = useGet(
    '/admin/settings',
    ['getSettingsData'],
  );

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

  useEffect(() => {
    if (destinationData && originData) {
      const zone = getShippingZone(originData.address, destinationData.address);
      setShippingZone(zone);
    }
  }, [destinationData, originData]);

  // Calculate route when data is available
  useEffect(() => {
    const calculateRoute = async () => {
      if (!isLoaded || !originData || !destinationData) return;

      setIsRouteLoading(true);
      setRouteError(null);

      try {
        const directionsService = new window.google.maps.DirectionsService();
        const origin = new window.google.maps.LatLng(
          originData.latLng.lat,
          originData.latLng.lng,
        );
        const destination = new window.google.maps.LatLng(
          destinationData.latLng.lat,
          destinationData.latLng.lng,
        );

        const response = await new Promise<google.maps.DirectionsResult>(
          (resolve, reject) => {
            directionsService.route(
              {
                origin,
                destination,
                travelMode: google.maps.TravelMode.DRIVING,
                avoidTolls: false,
              },
              (result, status) => {
                if (status === 'OK' && result) {
                  resolve(result);
                } else {
                  reject(new Error('Failed to calculate route'));
                }
              },
            );
          },
        );

        const route = response.routes[0];
        let totalDistance = 0;
        let totalDuration = 0;

        route.legs.forEach((leg) => {
          if (leg.distance?.value && leg.duration?.value) {
            totalDistance += leg.distance.value;
            totalDuration += leg.duration.value;
          }
        });

        // Convert to hours and minutes
        const hours = Math.floor(totalDuration / 3600);
        const minutes = Math.floor((totalDuration % 3600) / 60);
        const durationText = `${hours > 0 ? `${hours} hr ` : ''}${minutes} min`;

        setRouteData({
          distance: totalDistance / 1000, // Convert to km
          duration: durationText,
        });
      } catch (error) {
        console.error('Route calculation error:', error);
        setRouteError('Failed to calculate distance');
      } finally {
        setIsRouteLoading(false);
      }
    };

    calculateRoute();
  }, [isLoaded, originData, destinationData]);

  // Memoized volumetric weight calculation
  const volumetricWeight = useMemo(() => {
    if (!settingsData) return 0;

    if (step3.package.type === 'custom') {
      const weight =
        parseFloat(step3.custom_package_size.length) *
        parseFloat(step3.custom_package_size.width) *
        parseFloat(step3.custom_package_size.height);
      return weight / settingsData.shipping_volumetric_divisor;
    }

    const packageType = step3.package.type;
    const dimensions = settingsData?.[packageType];
    const weight = dimensions
      ? dimensions.length * dimensions.width * dimensions.height
      : 0;
    return weight / settingsData.shipping_volumetric_divisor;
  }, [step3, settingsData]);

  // Price calculation with route distance
  const priceParams: PriceParams = useMemo(
    () => ({
      actualWeight: parseFloat(step3.package.weight),
      actualWeightFee: settingsData?.shipping_weight_fee?.actual_weight ?? 0,
      baseRate: settingsData?.shipping_base_rate ?? 0,
      computationType: settingsData?.shipping_computation_type ?? 0,
      deliveryTypeFee:
        settingsData?.shipping_delivery_type_fee[step3.delivery_type] ?? 0,
      distanceKm: routeData?.distance ?? 0,
      handlingFee: settingsData?.tax ?? 0,
      ratePerKm: settingsData?.rate_per_km ?? 0,
      volumetricWeight: volumetricWeight,
      volumeWeightFee:
        settingsData?.shipping_weight_fee?.volumetric_weight ?? 0,
      zoneMultiplier:
        getZoneMultiplier(shippingZone, settingsData?.shipping_zone_fee) ?? 0,
      itemValue: parseFloat(step3.item.value),
      shippingValuation: {
        base_price: settingsData?.shipping_valuation?.base_price ?? 0,
        min_amount: settingsData?.shipping_valuation?.min_amount ?? 0,
        percentage: settingsData?.shipping_valuation?.min_amount ?? 0,
      },
    }),
    [step3, settingsData, routeData, volumetricWeight, shippingZone],
  );

  const fee = computePrice(priceParams);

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
          isRouteLoading ||
          settingsLoading
        }
        zIndex={1000}
        overlayProps={{ radius: 'sm', blur: 2 }}
        loaderProps={{ color: 'phBlue.9', type: 'bars' }}
      />
      {routeError && (
        <Paper withBorder p="md" mb="md" bg="red.1">
          <Text c="red">{routeError}</Text>
        </Paper>
      )}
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
            <Text c={'phBlue.9'}>0</Text>
          </Flex>
          <Flex justify={'space-between'} w={'100%'}>
            <Text fw={600}>Sub Total:</Text>
            <Text>{formatToPeso(fee.subTotal)}</Text>
          </Flex>
          {fee.valuationCharge > 0 && (
            <Flex justify={'space-between'} w={'100%'}>
              <Text fw={600}>Insurance:</Text>
              <Text>{formatToPeso(fee.valuationCharge)}</Text>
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
