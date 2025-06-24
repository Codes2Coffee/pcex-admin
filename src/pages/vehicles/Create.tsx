import { useAuth } from '@/components/AuthProvider';
import ContentWrapper from '@/components/ContentWrapper';
import { errorNotification, successNotification } from '@/helpers/notification';
import { useGet, usePatch, usePost } from '@/hooks/react-query/react-query';
import { VEHICLE_STATUS } from '@/utils';
import {
  Button,
  Flex,
  Grid,
  Select,
  Stack,
  Textarea,
  TextInput,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconChevronLeft } from '@tabler/icons-react';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';

function CreateVehicle() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  console.log('current', currentUser);
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const id = searchParams.get('id');
  const { data: driverSelect } = useGet('/admin/driver/select', [
    'getDriverSelect',
  ]);
  const { mutate, isPending } = usePost('/admin/vehicle');
  const { mutate: update, isPending: updatePending } = usePatch(
    `/admin/vehicle/${id}`,
  );
  const { data: vehicleData } = useGet(
    `/admin/vehicle/${id}`,
    ['getVehicleDetails'],
    undefined,
    !!id,
  );

  const { data: vehicleTypes } = useGet('/admin/vehicle/types', [
    'getVehicleTypes',
  ]);
  console.log('types', vehicleTypes);
  const form = useForm({
    initialValues: {
      name: '',
      type: '',
      driver: '',
      status: '',
      rejection_notes: '',
    },
    validate: {
      // driver: (val: any) => (!val ? 'Driver is required.' : null),
    },
  });

  useEffect(() => {
    if (vehicleData && id) {
      form.setFieldValue('name', vehicleData?.name ?? '');
      form.setFieldValue('type', vehicleData?.type ?? '');
      form.setFieldValue('driver', vehicleData?.driver ?? '');
      form.setFieldValue('status', vehicleData?.status ?? '');
      form.setFieldValue('rejection_notes', vehicleData?.rejection_notes ?? '');
    }
  }, [vehicleData, id]);

  const handleSubmit = (values: any) => {
    const { status, rejection_notes, driver, ...newValues } = values;
    if (driver) {
      newValues.driver = driver;
    }
    if (id) {
      newValues.status = status;
      if (status === 'rejected') {
        newValues.rejection_notes = rejection_notes;
      }
      update(newValues, {
        onSuccess: () => {
          successNotification('Successfully updated vehicle.');
          navigate('/vehicles');
        },
        onError: (e: any) => {
          console.log(e);
          errorNotification('Something went wrong while updating vehicle.');
        },
      });
    } else {
      mutate(newValues, {
        onSuccess: () => {
          successNotification('Successfully created vehicle.');
          navigate('/vehicles');
        },
        onError: (e: any) => {
          console.log(e);
          errorNotification('Something went wrong while creating vehicle.');
        },
      });
    }
  };

  const vehicleStatusOptions = Object.values(VEHICLE_STATUS).map((status) => ({
    value: status,
    label: status.charAt(0).toUpperCase() + status.slice(1),
  }));

  return (
    <form
      onSubmit={(event) =>
        form.onSubmit(() => handleSubmit(form.values))(event)
      }
    >
      <Stack px={50} mt={50} gap={40}>
        <Flex justify={'space-between'} align={'center'}>
          <Button
            onClick={() => navigate('/vehicles')}
            variant="transparent"
            color="defaultBlue.9"
            leftSection={<IconChevronLeft />}
            size="compact-lg"
          >
            {id ? 'Update Vehicle' : 'Create Vehicle'}
          </Button>
          <Flex gap={10} align={'center'}>
            <Button
              color="defaultBlue.9"
              variant="outline"
              onClick={() => navigate('/vehicles')}
            >
              Cancel
            </Button>
            <Button
              color="phBlue.9"
              type="submit"
              loading={isPending || updatePending}
              disabled={isPending || updatePending}
            >
              {id ? 'Update' : 'Save'}
            </Button>
          </Flex>
        </Flex>
        <ContentWrapper>
          <Stack align="flex-start">
            <Grid w={'100%'} align="center">
              <Grid.Col span={6}>
                <TextInput
                  label="Vehicle Name"
                  placeholder="Enter Name"
                  required
                  {...form.getInputProps('name')}
                />
              </Grid.Col>

              <Grid.Col span={6}>
                {/* <TextInput
                  label="Vehicle Type"
                  placeholder="Enter Type"
                  required
                  {...form.getInputProps('type')}
                /> */}
                <Select
                  required
                  label="Vehicle Type"
                  placeholder="Select Vehicle Type"
                  searchable
                  {...form.getInputProps('type')}
                  data={vehicleTypes?.map((type: any) => ({
                    label: type.name,
                    value: type._id,
                  }))}
                  allowDeselect={false}
                />
              </Grid.Col>

              <Grid.Col span={6}>
                <Select
                  label="Driver"
                  placeholder="Select Driver"
                  disabled={vehicleData?.owner ? true : false}
                  searchable
                  {...form.getInputProps('driver')}
                  data={driverSelect?.map((hub: any) => ({
                    label: hub.name,
                    value: hub._id,
                  }))}
                />
              </Grid.Col>
              {id && (
                <Grid.Col span={6}>
                  <Select
                    required
                    label="Status"
                    placeholder="Select Status"
                    searchable
                    {...form.getInputProps('status')}
                    data={vehicleStatusOptions}
                    allowDeselect={false}
                  />
                </Grid.Col>
              )}
              {form.values.status === 'rejected' && (
                <Grid.Col span={12}>
                  <Textarea
                    label="Notes"
                    {...form.getInputProps('rejection_notes')}
                  />
                </Grid.Col>
              )}
            </Grid>
          </Stack>
        </ContentWrapper>
      </Stack>
    </form>
  );
}

export default CreateVehicle;
