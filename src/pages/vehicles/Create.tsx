import ContentWrapper from '@/components/ContentWrapper';
import { errorNotification, successNotification } from '@/helpers/notification';
import { useGet, usePatch, usePost } from '@/hooks/react-query/react-query';
import {
  Button,
  Flex,
  Grid,
  Select,
  Stack,
  Switch,
  TextInput,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconChevronLeft } from '@tabler/icons-react';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';

function CreateVehicle() {
  const navigate = useNavigate();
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
    ['getHubUser'],
    undefined,
    !!id,
  );
  const form = useForm({
    initialValues: {
      name: '',
      type: '',
      driver: '',
      active: true,
    },
  });

  useEffect(() => {
    if (vehicleData && id) {
      form.setFieldValue('name', vehicleData?.name ?? '');
      form.setFieldValue('type', vehicleData?.type ?? '');
      form.setFieldValue('driver', vehicleData?.driver ?? '');
      form.setFieldValue('active', vehicleData?.active ?? false);
    }
  }, [vehicleData, id]);

  const handleSubmit = (values: any) => {
    if (id) {
      update(values, {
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
      mutate(values, {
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
            {id ? 'Edit Vehicle' : 'Create Vehicle'}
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
              Save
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
                <TextInput
                  label="Vehicle Type"
                  placeholder="Enter Type"
                  required
                  {...form.getInputProps('type')}
                />
              </Grid.Col>

              <Grid.Col span={6}>
                <Select
                  required
                  label="Driver"
                  placeholder="Select Driver"
                  searchable
                  {...form.getInputProps('driver')}
                  data={driverSelect?.map((hub: any) => ({
                    label: hub.name,
                    value: hub._id,
                  }))}
                  allowDeselect={false}
                />
              </Grid.Col>
            </Grid>
            <Switch
              mt={'md'}
              color="phBlue.9"
              label="Enabled"
              radius="lg"
              checked={form.values.active}
              onChange={(e) =>
                form.setFieldValue('active', e.currentTarget.checked)
              }
            />
          </Stack>
        </ContentWrapper>
      </Stack>
    </form>
  );
}

export default CreateVehicle;
