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

interface Props {
  data: SenderForm;
  onSubmit: (values: any) => void;
  setSelectedAddress: React.Dispatch<React.SetStateAction<SelectedAddress>>;
  senderEdit: boolean;
  setSenderEdit: React.Dispatch<React.SetStateAction<boolean>>;
  edit?: string;
  parcelData?: any;
}
import { Brgy, City, Province, Region } from '../../../types/address';
import { SenderForm } from '@/types/values';
import { useGet } from '@/hooks/react-query/react-query';
import { SelectedAddress } from './Create';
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
  //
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
  const { data: hubSelect } = useGet('/admin/hub/select', ['getHubSelect']);
  const { data: regionsData } = useGet('/address/regions', ['getRegions']);
  const { data: provinceData } = useGet(
    '/address/province',
    ['getProvinces'],
    { 'filter.main_region_id': `$eq:${selectedRegion}` },
    !!selectedRegion,
  );
  const { data: citiesData } = useGet(
    '/address/city',
    ['getCities'],
    { 'filter.main_province_id': `$eq:${selectedProvince}` },
    !!selectedProvince,
  );
  const { data: brgydata } = useGet(
    '/address/barangay',
    ['getBarangays'],
    { 'filter.main_city_id': `$eq:${selectedCity}` },
    !!selectedCity,
  );
  //
  useEffect(() => {
    const lastSender = localStorage.getItem('lastSender');
    setHasLastSender(!!lastSender);
  }, []);
  //
  useEffect(() => {
    setRegionsState(
      regionsData?.filter((val: any) => [4, 6, 14].includes(val.id)),
    );
  }, [regionsData]);

  useEffect(() => {
    if (provinceData) {
      const uniqueProvinces = Array.from(
        provinceData?.reduce((map: any, item: any) => {
          map.set(item.province_code, item);
          return map;
        }, new Map<string, Province>()),
      ).map(([, value]: any) => value);

      setProvincesState(uniqueProvinces);

      setSelectedProvince('');
      setSelectedCity('');
      setSelectedBrgy('');
    }
  }, [provinceData]);

  useEffect(() => {
    if (citiesData) {
      setCitiesState(citiesData);
      setSelectedCity('');
      setSelectedBrgy('');
    }
  }, [citiesData]);

  useEffect(() => {
    if (brgydata) {
      setBrgysState(brgydata);
      setSelectedBrgy('');
    }
  }, [brgydata]);
  //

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

  useEffect(() => {
    if (
      edit &&
      parcelData &&
      !senderEdit &&
      regionsState &&
      provincesState &&
      citiesState &&
      brgysState
    ) {
      form.setFieldValue('origin_hub', parcelData.origin_hub[0]._id ?? '');
      form.setFieldValue('sender', parcelData.sender);
      form.setFieldValue(
        'sender_address.addressLine',
        parcelData.sender_address.addressLine ?? '',
      );
      form.setFieldValue(
        'sender_address.region',
        parcelData.sender_address.region.main_id ?? '',
      );
      form.setFieldValue(
        'sender_address.province',
        parcelData.sender_address.province.main_id ?? '',
      );
      form.setFieldValue(
        'sender_address.city',
        parcelData.sender_address.city.main_id ?? '',
      );
      form.setFieldValue(
        'sender_address.barangay',
        parcelData.sender_address.barangay.main_id ?? '',
      );
      form.setFieldValue(
        'sender_address.postal_code',
        parcelData.sender_address.postal_code ?? '',
      );
      setSelectedRegion(parcelData.sender_address.region.main_id ?? '');
      setSelectedProvince(parcelData.sender_address.province.main_id ?? '');
      setSelectedCity(parcelData.sender_address.city.main_id ?? '');
      setSelectedBrgy(parcelData.sender_address.barangay.main_id ?? '');
      const currentregion = regionsState.find(
        (reg) => reg.main_id === parcelData.sender_address.region.main_id,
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
          region: currentregion?.region_name ?? '',
          province: currentProvince?.province_name ?? '',
          city: currentCity?.city_name ?? '',
          barangay: currentBrgy?.barangay_name ?? '',
        },
      }));
    }
  }, [edit, parcelData, regionsState, provincesState, citiesState, brgysState]);

  useEffect(() => {
    if (senderEdit) {
      if (citiesState && data.sender_address.region) {
        setSelectedRegion(data.sender_address.region);
      }
      if (data.sender_address.province && provincesState) {
        setSelectedProvince(data.sender_address.province);
      }
      if (data.sender_address.city && citiesState) {
        setSelectedCity(data.sender_address.city);
      }
      if (data.sender_address.barangay && brgysState) {
        setSelectedBrgy(data.sender_address.barangay);
      }
    }
  }, [data, citiesState, provincesState, regionsState, brgysState, senderEdit]);

  useEffect(() => {
    if (senderEdit && selectedBrgy) {
      setSenderEdit(false);
    }
  }, [senderEdit, selectedBrgy]);

  // use previous sender effect
  useEffect(() => {
    if (usePreviousSender) {
      const lastSender = localStorage.getItem('lastSender');
      if (lastSender) {
        const parsed = JSON.parse(lastSender);

        setSelectedRegion(parsed.sender_address.region);
        setSelectedProvince('');
        setSelectedCity('');
        setSelectedBrgy('');

        form.setValues(parsed);
      }
    }
  }, [usePreviousSender]);

  useEffect(() => {
    if (usePreviousSender && selectedRegion && provinceData) {
      const lastSender = localStorage.getItem('lastSender');
      if (lastSender) {
        const parsed = JSON.parse(lastSender);
        setSelectedProvince(parsed.sender_address.province);
      }
    }
  }, [selectedRegion, provinceData, usePreviousSender]);

  useEffect(() => {
    if (usePreviousSender && selectedProvince && citiesData) {
      const lastSender = localStorage.getItem('lastSender');
      if (lastSender) {
        const parsed = JSON.parse(lastSender);
        setSelectedCity(parsed.sender_address.city);
      }
    }
  }, [selectedProvince, citiesData, usePreviousSender]);

  useEffect(() => {
    if (usePreviousSender && selectedCity && brgydata) {
      const lastSender = localStorage.getItem('lastSender');
      if (lastSender) {
        const parsed = JSON.parse(lastSender);
        setSelectedBrgy(parsed.sender_address.barangay);
      }
    }
  }, [selectedCity, brgydata, usePreviousSender]);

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
            />
          </Grid.Col>
        </Grid>
      </Stack>
    </form>
  );
}

export default Sender;
