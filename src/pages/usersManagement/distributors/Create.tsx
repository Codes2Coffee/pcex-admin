import {
  Button,
  Flex,
  Grid,
  Select,
  Stack,
  Switch,
  Text,
  TextInput,
} from '@mantine/core';
import { IconChevronLeft } from '@tabler/icons-react';
import ContentWrapper from '../../../components/ContentWrapper';
import { useLocation, useNavigate } from 'react-router';
import { useEffect, useRef, useState } from 'react';
import { Brgy, City, Province, Region } from '../../../types/address';
import { useForm } from '@mantine/form';
import { useGet, usePatch, usePost } from '@/hooks/react-query/react-query';
import { errorNotification, successNotification } from '@/helpers/notification';
import LocationPicker from '@/components/LocationPicker';

function CreateDistributor() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const id = searchParams.get('id');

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
  const { data: regionsData } = useGet('/address/regions', ['getRegions', id]);
  const { mutate, isPending } = usePost('/admin/hub');
  const { data: hubData, isLoading: isHubLoading } = useGet(
    `/admin/hub/${id}`,
    ['getHub'],
    undefined,
    !!id,
  );
  const { mutate: updateHub, isPending: updatePending } = usePatch(
    `/admin/hub/${id}`,
  );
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
  const { data: dfoData } = useGet('/admin/hub/select?type=district', [
    'getDfoSelect',
  ]);

  // Form initialization
  const form = useForm({
    initialValues: {
      name: '',
      owner_first_name: '',
      owner_middle_name: '',
      owner_last_name: '',
      phone_number: '',
      equity_stake: '',
      district_hub: '',
      address: {
        region: '',
        province: '',
        city: '',
        barangay: '',
        addressLine: '',
        postal_code: '',
      },
      type: '',
      co_founder: false,
      latLng: {
        lat: '',
        lng: '',
      },
      active: true,
    },
    validate: {
      phone_number: (value: string) =>
        /^09\d{9}$/.test(value)
          ? null
          : 'Phone number must be 11 digits and start with 09',
      latLng: ({ lat, lng }: any) =>
        lat && lng ? null : 'Please select a pinned location',
    },
  });

  // Effect to set regions data when loaded
  useEffect(() => {
    if (regionsData) {
      setRegionsState(regionsData);
    }
  }, [regionsData]);

  // Effect to handle provinces data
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

  // Effect to handle cities data
  useEffect(() => {
    if (citiesData) {
      setCitiesState(citiesData);
    }
  }, [citiesData]);

  // Effect to handle barangays data
  useEffect(() => {
    if (brgydata) {
      setBrgysState(brgydata);
    }
  }, [brgydata]);

  // Effect to load hub data in edit mode
  useEffect(() => {
    const loadHubData = async () => {
      if (!id || isHubLoading || !hubData || !regionsData) return;

      try {
        // Set basic form values
        form.setValues({
          ...form.values,
          name: hubData?.name ?? '',
          owner_first_name: hubData?.owner_first_name ?? '',
          owner_middle_name: hubData?.owner_middle_name ?? '',
          owner_last_name: hubData?.owner_last_name ?? '',
          phone_number: hubData?.phone_number ?? '',
          type: hubData?.type?.toString() ?? '',
          co_founder: hubData?.co_founder ?? false,
          equity_stake: hubData?.equity_stake ?? '',
          district_hub: hubData?.district_hub ?? '',
          active: hubData?.active ?? true,
          latLng: hubData?.latLng ?? { lat: '', lng: '' },
        });

        // Load address chain if exists
        if (hubData?.address) {
          const { region, province, city, barangay, addressLine, postal_code } =
            hubData.address;

          // Set region
          if (region) {
            form.setFieldValue('address.region', region);
            setSelectedRegion(region);

            // Wait for provinces to load
            await provinceRefetch();

            // Set province if available
            if (province) {
              form.setFieldValue('address.province', province);
              setSelectedProvince(province);

              // Wait for cities to load
              await cityRefetch();

              // Set city if available
              if (city) {
                form.setFieldValue('address.city', city);
                setSelectedCity(city);

                // Wait for barangays to load
                await brgyRefetch();

                // Set barangay if available
                if (barangay) {
                  form.setFieldValue('address.barangay', barangay);
                  setSelectedBrgy(barangay);
                }
              }
            }
          }

          // Set address line and postal code
          form.setFieldValue('address.addressLine', addressLine ?? '');
          form.setFieldValue('address.postal_code', postal_code ?? '');
        }
      } catch (error) {
        console.error('Error loading hub data:', error);
      }
    };

    loadHubData();
  }, [id, hubData, isHubLoading, regionsData]);

  const handleLocationSelect = (lat: number, lng: number) => {
    form.setFieldValue('latLng', { lat: lat.toString(), lng: lng.toString() });
  };

  const handleSubmit = (values: any) => {
    const { type, equity_stake, district_hub, ...newvalues } = values;
    newvalues.type = parseInt(type, 10);

    if (newvalues.type < 3 && district_hub) {
      newvalues.district_hub = district_hub;
    }

    if (newvalues.co_founder) {
      newvalues.equity_stake = parseInt(equity_stake, 10);
    } else {
      newvalues.equity_stake = 0;
    }

    if (id) {
      updateHub(newvalues, {
        onSuccess: () => {
          successNotification('Successfully updated hub.');
          navigate('/hubs');
        },
        onError: () => {
          errorNotification('Something went wrong while updating hub.');
        },
      });
    } else {
      mutate(newvalues, {
        onSuccess: () => {
          successNotification('Successfully created hub.');
          navigate('/hubs');
        },
        onError: () => {
          errorNotification('Something went wrong while creating hub.');
        },
      });
    }
  };

  const locRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (form.errors.latLng && locRef.current) {
      locRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [form.errors.latLng]);

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack px={50} mt={50} gap={40}>
        <Flex justify={'space-between'} align={'center'}>
          <Button
            onClick={() => {
              form.reset();
              navigate('/hubs');
            }}
            variant="transparent"
            color="defaultBlue.9"
            leftSection={<IconChevronLeft />}
            size="compact-lg"
          >
            {id ? 'Edit Hub' : 'Create Hub'}
          </Button>
          <Flex gap={10} align={'center'}>
            <Button
              color="defaultBlue.9"
              variant="outline"
              onClick={() => {
                form.reset();
                navigate('/hubs');
              }}
            >
              Cancel
            </Button>
            <Button
              color="phBlue.9"
              type="submit"
              loading={isPending || updatePending}
              disabled={isPending || updatePending}
            >
              Save
            </Button>
          </Flex>
        </Flex>
        <ContentWrapper>
          <Stack align="flex-start">
            <Text size="md" fw={600}>
              Owner Details
            </Text>
            <Grid w={'100%'}>
              <Grid.Col span={6}>
                <TextInput
                  label="Firstname"
                  placeholder="Enter Firstname"
                  required
                  {...form.getInputProps('owner_first_name')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Middlename (Optional)"
                  placeholder="Enter Middlename"
                  {...form.getInputProps('owner_middle_name')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Lastname"
                  placeholder="Enter Lastname"
                  required
                  {...form.getInputProps('owner_last_name')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Phone Number"
                  placeholder="Enter Phone number"
                  type="number"
                  required
                  {...form.getInputProps('phone_number')}
                />
              </Grid.Col>
            </Grid>
            <Text size="md" fw={600}>
              Hub Details
            </Text>
            <Grid w={'100%'}>
              <Grid.Col span={6}>
                <TextInput
                  label="Hub Name"
                  placeholder="Enter Hub name"
                  required
                  {...form.getInputProps('name')}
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
                    form.setFieldValue('address.region', val ?? '');
                    form.setFieldValue('address.province', '');
                    form.setFieldValue('address.city', '');
                    form.setFieldValue('address.barangay', '');
                    setSelectedRegion(val ?? '');
                    setSelectedProvince('');
                    setSelectedCity('');
                    setSelectedBrgy('');
                  }}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <Select
                  allowDeselect={false}
                  key={selectedRegion}
                  required
                  label="Province"
                  placeholder="Select Province"
                  searchable
                  value={selectedProvince}
                  data={provincesState.map((prov) => ({
                    value: prov.main_id,
                    label: prov.province_name,
                  }))}
                  onChange={(val) => {
                    form.setFieldValue('address.province', val ?? '');
                    form.setFieldValue('address.city', '');
                    form.setFieldValue('address.barangay', '');
                    setSelectedProvince(val ?? '');
                    setSelectedCity('');
                    setSelectedBrgy('');
                  }}
                  disabled={!selectedRegion}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <Select
                  allowDeselect={false}
                  key={selectedProvince}
                  required
                  label="City/Municipality"
                  placeholder="Select City/Municipality"
                  searchable
                  value={selectedCity}
                  data={citiesState.map((city) => ({
                    value: city.main_id,
                    label: city.city_name,
                  }))}
                  onChange={(val) => {
                    form.setFieldValue('address.city', val ?? '');
                    form.setFieldValue('address.barangay', '');
                    setSelectedCity(val ?? '');
                    setSelectedBrgy('');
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
                    form.setFieldValue('address.barangay', val ?? '');
                    setSelectedBrgy(val ?? '');
                  }}
                  disabled={!selectedCity}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Address Line"
                  placeholder="House/Unit No., Street Name etc."
                  required
                  {...form.getInputProps('address.addressLine')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Postal Code"
                  placeholder="Enter Postal Code"
                  type="number"
                  required
                  {...form.getInputProps('address.postal_code')}
                />
              </Grid.Col>

              <Grid.Col span={6}>
                <Select
                  allowDeselect={false}
                  required
                  label="Account Type"
                  placeholder="Select Account Type"
                  searchable
                  {...form.getInputProps('type')}
                  data={[
                    { label: 'HFO (Home)', value: '1' },
                    { label: 'CFO (Commercial)', value: '2' },
                    { label: 'DFO (District)', value: '3' },
                  ]}
                />
              </Grid.Col>
              {['1', '2'].includes(form.values.type) && (
                <Grid.Col span={6}>
                  <Select
                    allowDeselect={true}
                    label="District Hub (Optional)"
                    placeholder="Select District Hub"
                    searchable
                    {...form.getInputProps('district_hub')}
                    data={dfoData?.map((data: any) => ({
                      label: data.name,
                      value: data._id,
                    }))}
                  />
                </Grid.Col>
              )}

              <Grid.Col span={12}>
                <Switch
                  label="Active"
                  checked={form.values.active}
                  onChange={(e) =>
                    form.setFieldValue('active', e.currentTarget.checked)
                  }
                  color="phBlue.9"
                />
              </Grid.Col>
            </Grid>
            <Text size="md" fw={600} ref={locRef}>
              Pin Location
            </Text>
            {form.errors.latLng && (
              <Text size="sm" c={'red'}>
                {form.errors.latLng}
              </Text>
            )}

            <Grid w={'100%'}>
              <Grid.Col span={12}>
                <LocationPicker
                  onLocationSelect={handleLocationSelect}
                  latLng={
                    form.values.latLng.lat && form.values.latLng.lng
                      ? {
                          lat: parseFloat(form.values.latLng.lat),
                          lng: parseFloat(form.values.latLng.lng),
                        }
                      : undefined
                  }
                />
              </Grid.Col>
            </Grid>
          </Stack>
        </ContentWrapper>
      </Stack>
    </form>
  );
}

export default CreateDistributor;
