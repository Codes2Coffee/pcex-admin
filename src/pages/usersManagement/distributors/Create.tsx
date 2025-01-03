import {
  Button,
  Checkbox,
  Flex,
  Grid,
  PasswordInput,
  Select,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { IconChevronLeft, IconPercentage } from '@tabler/icons-react';
import ContentWrapper from '../../../components/ContentWrapper';
import { useNavigate } from 'react-router';
import { useEffect, useState } from 'react';
import {
  regions,
  provinces,
  cities,
  barangays,
} from 'select-philippines-address';
import { Brgy, City, Province, Region } from '../../../types/address';
import { useForm } from '@mantine/form';
import { SelectOptions } from '@/types/values';

function CreateDistributor() {
  const navigate = useNavigate();
  const [regionsState, setRegionsState] = useState<Region[]>([]);
  const [provincesState, setProvincesState] = useState<Province[]>([]);
  const [citiesState, setCitiesState] = useState<City[]>([]);
  const [brgysState, setBrgysState] = useState<Brgy[]>([]);
  //
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedBrgy, setSelectedBrgy] = useState('');
  //
  const [provinceOptions, setProvinceOptions] = useState<SelectOptions[]>([]);
  //
  useEffect(() => {
    regions().then((region: any) => setRegionsState(region));
  }, []);

  useEffect(() => {
    provinces(selectedRegion).then((province: Province[]) => {
      //filter out duplicate province_code values
      const uniqueProvinces = Array.from(
        province.reduce((map, item) => {
          map.set(item.province_code, item); // Keep the last occurrence
          return map;
        }, new Map<string, Province>()),
      ).map(([, value]) => value);

      setProvincesState(uniqueProvinces);
      setProvinceOptions(() =>
        uniqueProvinces.map((province) => ({
          value: province.province_code,
          label: province.province_name,
        })),
      );

      setSelectedProvince('');
      setSelectedCity('');
      setSelectedBrgy('');
    });
  }, [selectedRegion]);

  useEffect(() => {
    cities(selectedProvince).then((city: City[]) => {
      setCitiesState(city);
      setSelectedCity('');
      setSelectedBrgy('');
    });
  }, [selectedProvince]);

  useEffect(() => {
    barangays(selectedCity).then((barangays: Brgy[]) => {
      setBrgysState(barangays);
      setSelectedBrgy('');
    });
  }, [selectedCity]);
  console.log('REG: ', regionsState);
  //
  // form
  const form = useForm({
    initialValues: {
      firstName: '',
      middleName: '',
      lastName: '',
      phoneNumber: '',
      percentage: '',
      region: '',
      province: '',
      city: '',
      barangay: '',
      addressLine: '',
      accountType: '',
      status: '',
      coOwner: false,
    },
  });
  //
  const handleSubmit = (values: any) => {
    console.log(values);
  };
  return (
    <form
      onSubmit={(event) =>
        form.onSubmit(() => handleSubmit(form.values))(event)
      }
    >
      <Stack px={50} mt={50} gap={40}>
        <Flex justify={'space-between'} align={'center'}>
          <Button
            onClick={() => navigate('/distributors')}
            variant="transparent"
            color="defaultBlue.9"
            leftSection={<IconChevronLeft />}
            size="compact-lg"
          >
            Create Distributor
          </Button>
          <Flex gap={10} align={'center'}>
            <Button
              color="defaultBlue.9"
              variant="outline"
              onClick={() => navigate('/distributors')}
            >
              Cancel
            </Button>
            <Button color="blue" type="submit">
              Save
            </Button>
          </Flex>
        </Flex>
        <ContentWrapper>
          <Stack align="flex-start">
            <Text size="md" fw={600}>
              Account Details
            </Text>
            <Grid w={'100%'}>
              <Grid.Col span={4}>
                <TextInput
                  label="Firstname"
                  placeholder="Enter Firstname"
                  required
                  {...form.getInputProps('firstName')}
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <TextInput
                  label="Middlename (Optional)"
                  placeholder="Enter Middlename"
                  {...form.getInputProps('middleName')}
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <TextInput
                  label="Lastname"
                  placeholder="Enter Lastname"
                  required
                  {...form.getInputProps('lastName')}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <Select
                  allowDeselect={false}
                  required
                  label="Region"
                  placeholder="Select Region"
                  searchable
                  data={regionsState?.map((region) => ({
                    value: region.region_code,
                    label: region.region_name,
                  }))}
                  value={selectedRegion}
                  onChange={(val) => {
                    const selected = regionsState?.find(
                      (region) => region.region_code === val,
                    );
                    form.setFieldValue('region', selected?.region_name ?? '');
                    form.setFieldValue('province', '');
                    setSelectedProvince('');
                    setSelectedCity('');
                    setSelectedBrgy('');
                    setSelectedRegion(val ?? '');
                  }}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <Select
                  allowDeselect={false}
                  required
                  key={selectedRegion}
                  label="Province"
                  placeholder="Select Province"
                  searchable
                  value={selectedProvince}
                  data={provinceOptions}
                  onChange={(val) => {
                    const selected = provincesState.find(
                      (province) => province.province_code === val,
                    );
                    form.setFieldValue(
                      'province',
                      selected?.province_name ?? '',
                    );
                    form.setFieldValue('city', '');
                    setSelectedCity('');
                    setSelectedBrgy('');
                    setSelectedProvince(val ?? '');
                  }}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <Select
                  allowDeselect={false}
                  required
                  key={selectedProvince}
                  label="City"
                  placeholder="Select City"
                  searchable
                  value={selectedCity}
                  data={citiesState.map((city) => ({
                    value: city.city_code,
                    label: city.city_name,
                  }))}
                  onChange={(val) => {
                    const selected = citiesState.find(
                      (city) => city.city_code === val,
                    );
                    form.setFieldValue('city', selected?.city_name ?? '');
                    form.setFieldValue('barangay', '');
                    setSelectedBrgy('');
                    setSelectedCity(val ?? '');
                  }}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <Select
                  allowDeselect={false}
                  required
                  key={selectedCity}
                  label="Barangay"
                  placeholder="Select Barangay"
                  searchable
                  value={selectedBrgy}
                  data={brgysState.map((brgy) => ({
                    value: brgy.brgy_code,
                    label: brgy.brgy_name,
                  }))}
                  onChange={(val) => {
                    const selected = brgysState.find(
                      (brgy) => brgy.brgy_code === val,
                    );
                    form.setFieldValue('barangay', selected?.brgy_name ?? '');
                    setSelectedBrgy(val ?? '');
                  }}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Address Line"
                  placeholder="House/Unit No., Street Name etc."
                  required
                  {...form.getInputProps('addressLine')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Phone Number"
                  placeholder="Enter Phone number"
                  type="number"
                  required
                  {...form.getInputProps('phoneNumber')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <Select
                  allowDeselect={false}
                  required
                  label="Account Type"
                  placeholder="Select Account Type"
                  searchable
                  {...form.getInputProps('accountType')}
                  data={[
                    { label: 'Regional', value: 'regional' },
                    { label: 'Provincial', value: 'provincial' },
                    { label: 'City/Municipality', value: 'city' },
                  ]}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <Select
                  allowDeselect={false}
                  required
                  label="Status"
                  placeholder="Select Status"
                  searchable
                  {...form.getInputProps('status')}
                  data={[
                    { label: 'Active', value: 'active' },
                    { label: 'Inactive', value: 'inactive' },
                  ]}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <Flex align={'center'} justify={'space-between'} gap={10}>
                  <Checkbox
                    label="Co-Owner"
                    {...form.getInputProps('coOwner')}
                  />
                  {form.values.coOwner && (
                    <TextInput
                      label="Equity Stake"
                      w={'60%'}
                      placeholder="Enter Percentage"
                      type="number"
                      rightSection={<IconPercentage />}
                      required
                      {...form.getInputProps('percentage')}
                    />
                  )}
                </Flex>
              </Grid.Col>
              <Grid.Col span={3}></Grid.Col>
            </Grid>
          </Stack>
        </ContentWrapper>
      </Stack>
    </form>
  );
}

export default CreateDistributor;
