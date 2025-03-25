import { Grid, Select, Stack, Text, Textarea, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { Brgy, City, Province, Region } from '../../../types/address';
import { ReceiverForm } from '@/types/values';
import { useEffect, useState } from 'react';
import { useGet } from '@/hooks/react-query/react-query';
import { SelectedAddress } from './Create';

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
    },
  });

  useEffect(() => {
    if (
      edit &&
      parcelData &&
      !receiverEdit &&
      regionsState &&
      provincesState &&
      citiesState &&
      brgysState
    ) {
      form.setFieldValue(
        'destination_hub',
        parcelData.destination_hub[0]._id ?? '',
      );
      form.setFieldValue('receiver', parcelData.receiver ?? '');
      form.setFieldValue(
        'receiver_address.addressLine',
        parcelData.receiver_address.addressLine ?? '',
      );
      form.setFieldValue(
        'receiver_address.region',
        parcelData.receiver_address.region.main_id ?? '',
      );
      form.setFieldValue(
        'receiver_address.province',
        parcelData.receiver_address.province.main_id ?? '',
      );
      form.setFieldValue(
        'receiver_address.city',
        parcelData.receiver_address.city.main_id ?? '',
      );
      form.setFieldValue(
        'receiver_address.barangay',
        parcelData.receiver_address.barangay.main_id ?? '',
      );
      form.setFieldValue(
        'receiver_address.postal_code',
        parcelData.receiver_address.postal_code ?? '',
      );
      form.setFieldValue(
        'receiver_address.note',
        parcelData.receiver_address.note ?? '',
      );
      setSelectedRegion(parcelData.receiver_address.region.main_id ?? '');
      setSelectedProvince(parcelData.receiver_address.province.main_id ?? '');
      setSelectedCity(parcelData.receiver_address.city.main_id ?? '');
      setSelectedBrgy(parcelData.receiver_address.barangay.main_id ?? '');
      const currentregion = regionsState.find(
        (reg) => reg.main_id === parcelData.receiver_address.region.main_id,
      );
      const currentProvince = provincesState.find(
        (prov) => prov.main_id === parcelData.receiver_address.province.main_id,
      );
      const currentCity = citiesState.find(
        (city) => city.main_id === parcelData.receiver_address.city.main_id,
      );
      const currentBrgy = brgysState.find(
        (brgy) => brgy.main_id === parcelData.receiver_address.barangay.main_id,
      );
      setSelectedAddress((prev) => ({
        ...prev,
        receiver: {
          ...prev.receiver,
          region: currentregion?.region_name ?? '',
          province: currentProvince?.province_name ?? '',
          city: currentCity?.city_name ?? '',
          barangay: currentBrgy?.barangay_name ?? '',
        },
      }));
    }
  }, [edit, parcelData, regionsState, provincesState, citiesState, brgysState]);

  useEffect(() => {
    if (receiverEdit) {
      if (citiesState && data.receiver_address.region) {
        setSelectedRegion(data.receiver_address.region);
      }
      if (data.receiver_address.province && provincesState) {
        setSelectedProvince(data.receiver_address.province);
      }
      if (data.receiver_address.city && citiesState) {
        setSelectedCity(data.receiver_address.city);
      }
      if (data.receiver_address.barangay && brgysState) {
        setSelectedBrgy(data.receiver_address.barangay);
      }
    }
  }, [
    data,
    citiesState,
    provincesState,
    regionsState,
    brgysState,
    receiverEdit,
  ]);
  useEffect(() => {
    if (receiverEdit && selectedBrgy) {
      setReceiverEdit(false);
    }
  }, [selectedBrgy, receiverEdit]);
  return (
    <form id="step-2-form" onSubmit={form.onSubmit(onSubmit)}>
      <Stack>
        <Grid>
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
            />
          </Grid.Col>
        </Grid>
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
        </Grid>
      </Stack>
    </form>
  );
}

export default Receiver;
