import {
  Checkbox,
  Flex,
  Grid,
  Select,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useEffect, useState } from 'react';
import { Brgy, City, Province, Region } from '../../../types/address';
import { SenderForm } from '@/types/values';
import { useGet } from '@/hooks/react-query/react-query';
import { SelectedAddress } from './Create';

interface Props {
  data: SenderForm;
  onSubmit: (values: any) => void;
  setSelectedAddress: React.Dispatch<React.SetStateAction<SelectedAddress>>;
  senderEdit: boolean;
  setSenderEdit: React.Dispatch<React.SetStateAction<boolean>>;
  edit?: string;
  parcelData?: any;
}

function Sender({
  data,
  onSubmit,
  setSelectedAddress,
  senderEdit,
  setSenderEdit,
  edit,
  parcelData,
}: Props) {
  const [usePreviousSender, setUsePreviousSender] = useState(false);
  const [hasLastSender, setHasLastSender] = useState(false);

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

  // Data fetching hooks
  const { data: hubSelect } = useGet('/admin/hub/select', ['getHubSelect']);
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

  // Check for last sender in localStorage
  useEffect(() => {
    const lastSender = localStorage.getItem('lastSender');
    setHasLastSender(!!lastSender);
  }, []);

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
  const form = useForm<SenderForm>({
    initialValues: data || {
      sender: {
        first_name: '',
        email: '',
        last_name: '',
        middle_name: '',
        phone: '',
      },
      sender_address: {
        addressLine: '',
        barangay: '',
        city: '',
        postal_code: '',
        province: '',
        region: '',
      },
      origin_hub: '',
    },
    validate: {
      sender: {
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
    },
  });

  // Load parcel data in edit mode
  useEffect(() => {
    const loadParcelData = async () => {
      if (!edit || !parcelData || senderEdit || !regionsState?.length) return;

      try {
        // Set basic form values
        form.setValues({
          origin_hub: parcelData.origin_hub[0]._id ?? '',
          sender: parcelData.sender,
          sender_address: {
            ...parcelData.sender_address,
            region: parcelData.sender_address.region.main_id ?? '',
            province: parcelData.sender_address.province.main_id ?? '',
            city: parcelData.sender_address.city.main_id ?? '',
            barangay: parcelData.sender_address.barangay.main_id ?? '',
          },
        });

        // Set selected address values
        const regionId = parcelData.sender_address.region.main_id;
        if (regionId) {
          setSelectedRegion(regionId);

          // Wait for provinces to load
          await provinceRefetch();

          const provinceId = parcelData.sender_address.province.main_id;
          if (provinceId) {
            setSelectedProvince(provinceId);

            // Wait for cities to load
            await cityRefetch();

            const cityId = parcelData.sender_address.city.main_id;
            if (cityId) {
              setSelectedCity(cityId);

              // Wait for barangays to load
              await brgyRefetch();

              const barangayId = parcelData.sender_address.barangay.main_id;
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
          (prov) => prov.main_id === parcelData.sender_address.province.main_id,
        );
        const currentCity = citiesState.find(
          (city) => city.main_id === parcelData.sender_address.city.main_id,
        );
        const currentBrgy = brgysState.find(
          (brgy) => brgy.main_id === parcelData.sender_address.barangay.main_id,
        );

        setSelectedAddress((prev) => ({
          ...prev,
          sender: {
            ...prev.sender,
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

  // Handle sender edit mode
  useEffect(() => {
    if (senderEdit) {
      form.setValues(data);

      if (data.sender_address.region) {
        setSelectedRegion(data.sender_address.region);
      }
      if (data.sender_address.province) {
        setSelectedProvince(data.sender_address.province);
      }
      if (data.sender_address.city) {
        setSelectedCity(data.sender_address.city);
      }
      if (data.sender_address.barangay) {
        setSelectedBrgy(data.sender_address.barangay);
      }
    }
  }, [senderEdit, data]);

  // Reset sender edit flag when address is fully loaded
  useEffect(() => {
    if (senderEdit && selectedBrgy) {
      setSenderEdit(false);
    }
  }, [senderEdit, selectedBrgy]);

  // Handle use previous sender
  useEffect(() => {
    const loadPreviousSender = async () => {
      if (!usePreviousSender) return;

      const lastSender = localStorage.getItem('lastSender');
      if (!lastSender) return;

      const parsed = JSON.parse(lastSender);
      form.setValues(parsed);

      // Load address chain from previous sender
      if (parsed.sender_address.region) {
        setSelectedRegion(parsed.sender_address.region);

        // Wait for provinces to load
        await provinceRefetch();

        if (parsed.sender_address.province) {
          setSelectedProvince(parsed.sender_address.province);

          // Wait for cities to load
          await cityRefetch();

          if (parsed.sender_address.city) {
            setSelectedCity(parsed.sender_address.city);

            // Wait for barangays to load
            await brgyRefetch();

            if (parsed.sender_address.barangay) {
              setSelectedBrgy(parsed.sender_address.barangay);
            }
          }
        }
      }
    };

    loadPreviousSender();
  }, [usePreviousSender]);

  return (
    <form
      id="step-1-form"
      onSubmit={form.onSubmit((values) => {
        localStorage.setItem('lastSender', JSON.stringify(values));
        onSubmit(values);
      })}
    >
      <Stack>
        <Grid>
          <Grid.Col span={12}>
            <Select
              label="Origin Hub"
              placeholder="Select Origin hub"
              searchable
              allowDeselect={false}
              {...form.getInputProps('origin_hub')}
              data={hubSelect?.map((hub: { name: string; _id: string }) => ({
                label: hub.name,
                value: hub._id,
              }))}
              required
            />
          </Grid.Col>
        </Grid>
        <Flex w={'100%'} mt={'md'} justify={'flex-end'}>
          {hasLastSender && (
            <Checkbox
              label="Use Previous Sender"
              labelPosition="left"
              checked={usePreviousSender}
              onChange={(event) =>
                setUsePreviousSender(event.currentTarget.checked)
              }
            />
          )}
        </Flex>
        <Text size="lg" fw={500}>
          Personal Information
        </Text>
        <Grid align="flex-end">
          <Grid.Col span={4}>
            <TextInput
              label="First Name"
              required
              placeholder="Enter First Name"
              {...form.getInputProps('sender.first_name')}
            />
          </Grid.Col>
          <Grid.Col span={4}>
            <TextInput
              label="Middle Name "
              placeholder="Enter Middle Name"
              {...form.getInputProps('sender.middle_name')}
            />
          </Grid.Col>
          <Grid.Col span={4}>
            <TextInput
              label="Last Name"
              required
              placeholder="Enter Last Name"
              {...form.getInputProps('sender.last_name')}
            />
          </Grid.Col>
        </Grid>
        <Text size="lg" fw={500}>
          Contact Information
        </Text>
        <Grid align="flex-end">
          <Grid.Col span={6}>
            <TextInput
              label="Mobile Number"
              required
              placeholder="09XXXXXXXXX"
              type="number"
              {...form.getInputProps('sender.phone')}
              maxLength={11}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <TextInput
              label="Email Address (Optional)"
              placeholder="Enter Email Address"
              {...form.getInputProps('sender.email')}
            />
          </Grid.Col>
        </Grid>
        <Text size="lg" fw={500}>
          Address Information
        </Text>
        <Grid align="flex-end">
          <Grid.Col span={6}>
            <TextInput
              label="Address Line"
              placeholder="House/Unit No., Street Name etc."
              {...form.getInputProps('sender_address.addressLine')}
              required
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <TextInput
              label="Postal Code"
              placeholder="Enter Postal Code"
              {...form.getInputProps('sender_address.postal_code')}
              required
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
                  (reg) => val === reg.main_id,
                );
                setSelectedAddress((prev) => ({
                  ...prev,
                  sender: {
                    ...prev.sender,
                    region: selectedRegion?.region_name ?? '',
                  },
                }));
                form.setFieldValue('sender_address.region', val ?? '');
                form.setFieldValue('sender_address.province', '');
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
                  sender: {
                    ...prev.sender,
                    province: selectedProvince?.province_name ?? '',
                  },
                }));
                form.setFieldValue('sender_address.province', val ?? '');
                form.setFieldValue('sender_address.city', '');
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
                  sender: {
                    ...prev.sender,
                    city: selectedCity?.city_name ?? '',
                  },
                }));
                form.setFieldValue('sender_address.city', val ?? '');
                form.setFieldValue('sender_address.barangay', '');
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
                  sender: {
                    ...prev.sender,
                    barangay: selectedBarangay?.barangay_name ?? '',
                  },
                }));
                form.setFieldValue('sender_address.barangay', val ?? '');
                setSelectedBrgy(val ?? '');
              }}
              disabled={!selectedCity}
            />
          </Grid.Col>
        </Grid>
      </Stack>
    </form>
  );
}

export default Sender;
