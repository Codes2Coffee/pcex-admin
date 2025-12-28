import { Grid, Select, Stack, Text, Textarea, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { Brgy, City, Province, Region } from '../../../types/address';
import { ReceiverForm } from '@/types/values';
import { useEffect, useState } from 'react';
import { useGet } from '@/hooks/react-query/react-query';
import { SelectedAddress } from './Create';
import LocationPicker from '@/components/LocationPicker';

interface Props {
  data: ReceiverForm;
  onSubmit: (values: any) => void;
  setSelectedAddress: React.Dispatch<React.SetStateAction<SelectedAddress>>;
  receiverEdit: boolean;
  setReceiverEdit: React.Dispatch<React.SetStateAction<boolean>>;
  edit?: string;
  parcelData?: any;
}

function Receiver({
  data,
  onSubmit,
  setSelectedAddress,
  receiverEdit,
  setReceiverEdit,
  edit,
  parcelData,
}: Props) {
  // State for address components
  const [regionsState, setRegionsState] = useState<Region[]>([]);
  const [provincesState, setProvincesState] = useState<Province[]>([]);
  const [citiesState, setCitiesState] = useState<City[]>([]);
  const [brgysState, setBrgysState] = useState<Brgy[]>([]);

  // Selected address values
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedBrgy, setSelectedBrgy] = useState('');
  //
  const [selectedLatLng, setSelectedLatLng] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const nearestParams = {
    ...selectedLatLng,
    limit: 100,
  };

  // Data fetching hooks
  const { data: hubSelect } = useGet('/admin/hub/select', ['getHubSelect']);
  const { data: nearestHubs } = useGet(
    '/admin/hub/nearest',
    ['getNearestHubs'],
    nearestParams,
    !!selectedLatLng,
  );
  console.log('nearest', nearestHubs);
  const { data: regionsData } = useGet('/address/regions', ['getRegions']);
  const { data: provinceData, refetch: provinceRefetch } = useGet(
    '/address/province',
    ['getProvinces', selectedRegion],
    { 'filter.main_region_id': `$eq:${selectedRegion}` },
    !!selectedRegion,
  );
  const { data: citiesData, refetch: cityRefetch } = useGet(
    '/address/city',
    ['getCities', selectedProvince],
    { 'filter.main_province_id': `$eq:${selectedProvince}` },
    !!selectedProvince,
  );
  const { data: brgydata, refetch: brgyRefetch } = useGet(
    '/address/barangay',
    ['getBarangays', selectedCity],
    { 'filter.main_city_id': `$eq:${selectedCity}` },
    !!selectedCity,
  );

  // Set regions data when loaded
  useEffect(() => {
    if (regionsData) {
      setRegionsState(regionsData);
    }
  }, [regionsData]);

  // Handle provinces data
  useEffect(() => {
    if (provinceData) {
      const uniqueProvinces = Array.from(
        provinceData?.reduce((map: any, item: any) => {
          map.set(item.province_code, item);
          return map;
        }, new Map<string, Province>()),
      ).map(([, value]: any) => value);

      setProvincesState(uniqueProvinces);
    }
  }, [provinceData]);

  // Handle cities data
  useEffect(() => {
    if (citiesData) {
      setCitiesState(citiesData);
    }
  }, [citiesData]);

  // Handle barangays data
  useEffect(() => {
    if (brgydata) {
      setBrgysState(brgydata);
    }
  }, [brgydata]);

  // Form initialization
  const form = useForm<ReceiverForm>({
    initialValues: data || {
      receiver: {
        first_name: '',
        email: '',
        last_name: '',
        middle_name: '',
        phone: '',
      },
      receiver_address: {
        addressLine: '',
        barangay: '',
        city: '',
        postal_code: '',
        province: '',
        region: '',
        note: '',
        latLng: undefined,
      },
      destination_hub: '',
    },
    validate: {
      receiver: {
        email: (value) =>
          value
            ? /^\S+@\S+$/.test(value)
              ? null
              : 'Invalid email address'
            : null,
        phone: (value) => {
          const phMobileRegex = /^09\d{9}$/;
          return phMobileRegex.test(value) ? null : 'Invalid mobile number';
        },
      },
      receiver_address: {
        latLng: (value) =>
          value && value.lat && value.lng
            ? null
            : 'Please select a location on the map',
      },
    },
  });

  // Load parcel data in edit mode
  useEffect(() => {
    const loadParcelData = async () => {
      if (!edit || !parcelData || receiverEdit || !regionsState?.length) return;

      try {
        // Set basic form values
        form.setValues({
          destination_hub: parcelData.destination_hub ?? '',
          receiver: parcelData.receiver ?? '',
          receiver_address: {
            ...parcelData.receiver_address,
            region: parcelData.receiver_address.region.main_id ?? '',
            province: parcelData.receiver_address.province.main_id ?? '',
            city: parcelData.receiver_address.city.main_id ?? '',
            barangay: parcelData.receiver_address.barangay.main_id ?? '',
            latLng: parcelData.receiver_address.latLng
              ? {
                  lat:
                    typeof parcelData.receiver_address.latLng.lat === 'string'
                      ? parseFloat(parcelData.receiver_address.latLng.lat)
                      : parcelData.receiver_address.latLng.lat,
                  lng:
                    typeof parcelData.receiver_address.latLng.lng === 'string'
                      ? parseFloat(parcelData.receiver_address.latLng.lng)
                      : parcelData.receiver_address.latLng.lng,
                }
              : undefined,
          },
        });

        // Set selected latLng if it exists
        if (parcelData.receiver_address.latLng) {
          const lat =
            typeof parcelData.receiver_address.latLng.lat === 'string'
              ? parseFloat(parcelData.receiver_address.latLng.lat)
              : parcelData.receiver_address.latLng.lat;
          const lng =
            typeof parcelData.receiver_address.latLng.lng === 'string'
              ? parseFloat(parcelData.receiver_address.latLng.lng)
              : parcelData.receiver_address.latLng.lng;
          setSelectedLatLng({ lat, lng });
        }

        // Set selected address values
        const regionId = parcelData.receiver_address.region.main_id;
        if (regionId) {
          setSelectedRegion(regionId);

          // Wait for provinces to load
          await provinceRefetch();

          const provinceId = parcelData.receiver_address.province.main_id;
          if (provinceId) {
            setSelectedProvince(provinceId);

            // Wait for cities to load
            await cityRefetch();

            const cityId = parcelData.receiver_address.city.main_id;
            if (cityId) {
              setSelectedCity(cityId);

              // Wait for barangays to load
              await brgyRefetch();

              const barangayId = parcelData.receiver_address.barangay.main_id;
              if (barangayId) {
                setSelectedBrgy(barangayId);
              }
            }
          }
        }

        // Update selected address names
        const currentRegion = regionsState.find(
          (reg) => reg.main_id === regionId,
        );
        const currentProvince = provincesState.find(
          (prov) =>
            prov.main_id === parcelData.receiver_address.province.main_id,
        );
        const currentCity = citiesState.find(
          (city) => city.main_id === parcelData.receiver_address.city.main_id,
        );
        const currentBrgy = brgysState.find(
          (brgy) =>
            brgy.main_id === parcelData.receiver_address.barangay.main_id,
        );

        setSelectedAddress((prev) => ({
          ...prev,
          receiver: {
            ...prev.receiver,
            region: currentRegion?.region_name ?? '',
            province: currentProvince?.province_name ?? '',
            city: currentCity?.city_name ?? '',
            barangay: currentBrgy?.barangay_name ?? '',
          },
        }));
      } catch (error) {
        console.error('Error loading parcel data:', error);
      }
    };

    loadParcelData();
  }, [edit, parcelData, regionsState]);

  // Handle receiver edit mode
  useEffect(() => {
    if (receiverEdit) {
      form.setValues(data);

      if (data.receiver_address.region) {
        setSelectedRegion(data.receiver_address.region);
      }
      if (data.receiver_address.province) {
        setSelectedProvince(data.receiver_address.province);
      }
      if (data.receiver_address.city) {
        setSelectedCity(data.receiver_address.city);
      }
      if (data.receiver_address.barangay) {
        setSelectedBrgy(data.receiver_address.barangay);
      }
      if (data.receiver_address.latLng) {
        setSelectedLatLng(data.receiver_address.latLng);
      }
    }
  }, [receiverEdit, data]);

  // Reset receiver edit flag when address is fully loaded
  useEffect(() => {
    if (receiverEdit && selectedBrgy) {
      setReceiverEdit(false);
    }
  }, [receiverEdit, selectedBrgy]);

  const handleLocationSelect = (lat: number, lng: number) => {
    if (lat === 0 && lng === 0) {
      setSelectedLatLng(null);
      form.setFieldValue('receiver_address.latLng', undefined);
    } else {
      setSelectedLatLng({ lat, lng });
      form.setFieldValue('receiver_address.latLng', { lat, lng });
    }
  };

  return (
    <form id="step-2-form" onSubmit={form.onSubmit(onSubmit)}>
      <Stack>
        {/* <Grid>
          <Grid.Col span={12}>
            <Select
              label="Destination Hub"
              placeholder="Select Destination hub"
              searchable
              allowDeselect={false}
              {...form.getInputProps('destination_hub')}
              data={hubSelect?.map((hub: { name: string; _id: string }) => ({
                label: hub.name,
                value: hub._id,
              }))}
              required
            />
          </Grid.Col>
        </Grid> */}
        <Text size="lg" fw={500}>
          Personal Information
        </Text>
        <Grid align="flex-start">
          <Grid.Col span={4}>
            <TextInput
              label="First Name"
              required
              placeholder="Enter First Name"
              {...form.getInputProps('receiver.first_name')}
            />
          </Grid.Col>
          <Grid.Col span={4}>
            <TextInput
              label="Middle Name "
              placeholder="Enter Middle Name"
              {...form.getInputProps('receiver.middle_name')}
            />
          </Grid.Col>
          <Grid.Col span={4}>
            <TextInput
              label="Last Name"
              required
              placeholder="Enter Last Name"
              {...form.getInputProps('receiver.last_name')}
            />
          </Grid.Col>
        </Grid>
        <Text size="lg" fw={500}>
          Contact Information
        </Text>
        <Grid align="flex-start">
          <Grid.Col span={6}>
            <TextInput
              label="Mobile Number"
              required
              placeholder="09XXXXXXXXX"
              {...form.getInputProps('receiver.phone')}
              type="number"
              maxLength={11}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <TextInput
              label="Email Address (Optional)"
              placeholder="Enter Email Address"
              {...form.getInputProps('receiver.email')}
            />
          </Grid.Col>
        </Grid>
        <Text size="lg" fw={500}>
          Address Information
        </Text>
        <Grid align="flex-start">
          <Grid.Col span={6}>
            <TextInput
              label="Address Line"
              placeholder="House/Unit No., Street Name etc."
              required
              {...form.getInputProps('receiver_address.addressLine')}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <TextInput
              label="Postal Code"
              placeholder="Enter Postal Code"
              required
              {...form.getInputProps('receiver_address.postal_code')}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <Select
              allowDeselect={false}
              required
              label="Region"
              placeholder="Select Region"
              searchable
              data={regionsState?.map((region) => ({
                value: region.main_id,
                label: region.region_name,
              }))}
              value={selectedRegion}
              onChange={(val) => {
                const selectedRegion = regionsState.find(
                  (reg) => reg.main_id === val,
                );
                setSelectedAddress((prev) => ({
                  ...prev,
                  receiver: {
                    ...prev.receiver,
                    region: selectedRegion?.region_name ?? '',
                  },
                }));
                form.setFieldValue('receiver_address.region', val ?? '');
                form.setFieldValue('receiver_address.province', '');
                setSelectedProvince('');
                setSelectedCity('');
                setSelectedBrgy('');
                setSelectedRegion(val ?? '');
              }}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <Select
              allowDeselect={false}
              required
              key={selectedRegion}
              label="Province"
              placeholder="Select Province"
              searchable
              value={selectedProvince}
              data={provincesState.map((prov) => ({
                value: prov.main_id,
                label: prov.province_name,
              }))}
              onChange={(val) => {
                const selectedProvince = provincesState.find(
                  (prov) => prov.main_id === val,
                );
                setSelectedAddress((prev) => ({
                  ...prev,
                  receiver: {
                    ...prev.receiver,
                    province: selectedProvince?.province_name ?? '',
                  },
                }));
                form.setFieldValue('receiver_address.province', val ?? '');
                form.setFieldValue('receiver_address.city', '');
                setSelectedCity('');
                setSelectedBrgy('');
                setSelectedProvince(val ?? '');
              }}
              disabled={!selectedRegion}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <Select
              allowDeselect={false}
              required
              key={selectedProvince}
              label="City/Municipality"
              placeholder="Select City/Municipality"
              searchable
              value={selectedCity}
              data={citiesState.map((city) => ({
                value: city.main_id,
                label: city.city_name,
              }))}
              onChange={(val) => {
                const selectedCity = citiesState.find(
                  (city) => city.main_id === val,
                );
                setSelectedAddress((prev) => ({
                  ...prev,
                  receiver: {
                    ...prev.receiver,
                    city: selectedCity?.city_name ?? '',
                  },
                }));
                form.setFieldValue('receiver_address.city', val ?? '');
                form.setFieldValue('receiver_address.barangay', '');
                setSelectedBrgy('');
                setSelectedCity(val ?? '');
              }}
              disabled={!selectedProvince}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <Select
              allowDeselect={false}
              required
              key={selectedCity}
              label="Barangay"
              placeholder="Select Barangay"
              searchable
              value={selectedBrgy}
              data={brgysState.map((brgy) => ({
                value: brgy.main_id,
                label: brgy.barangay_name,
              }))}
              onChange={(val) => {
                const selectedBarangay = brgysState.find(
                  (brgy) => brgy.main_id === val,
                );
                setSelectedAddress((prev) => ({
                  ...prev,
                  receiver: {
                    ...prev.receiver,
                    barangay: selectedBarangay?.barangay_name ?? '',
                  },
                }));
                form.setFieldValue('receiver_address.barangay', val ?? '');
                setSelectedBrgy(val ?? '');
              }}
              disabled={!selectedCity}
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <Textarea
              label="Notes or Landmarks"
              placeholder="Enter Notes or Landmarks"
              autosize
              minRows={2}
              maxRows={4}
              {...form.getInputProps('receiver_address.note')}
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <LocationPicker
              label="Select Location"
              required
              clearable
              onLocationSelect={handleLocationSelect}
              latLng={
                selectedLatLng?.lat && selectedLatLng?.lng
                  ? {
                      lat: selectedLatLng.lat,
                      lng: selectedLatLng.lng,
                    }
                  : undefined
              }
              error={
                typeof form.errors.receiver_address === 'object' &&
                form.errors.receiver_address !== null &&
                'latLng' in form.errors.receiver_address
                  ? (form.errors.receiver_address as { latLng?: string }).latLng
                  : undefined
              }
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <Select
              label="Destination Hub"
              placeholder="Select Nearest Destination hub"
              searchable
              allowDeselect={false}
              {...form.getInputProps('destination_hub')}
              data={(selectedLatLng ? nearestHubs : hubSelect)?.map(
                (hub: { name: string; _id: string }) => ({
                  label: hub.name,
                  value: hub._id,
                }),
              )}
              nothingFoundMessage="No hubs near the pinned location"
              required
            />
          </Grid.Col>
        </Grid>
      </Stack>
    </form>
  );
}

export default Receiver;
