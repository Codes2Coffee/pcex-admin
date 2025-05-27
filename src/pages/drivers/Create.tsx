import ContentWrapper from '@/components/ContentWrapper';
import { errorNotification, successNotification } from '@/helpers/notification';
import { useGet, usePatch, usePost } from '@/hooks/react-query/react-query';
import { Button, Flex, Grid, Select, Stack, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconChevronLeft } from '@tabler/icons-react';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';

function CreateDriver() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const id = searchParams.get('id');
  const { data: hubSelect } = useGet('/admin/hub/select', ['getHubSelect']);
  const { mutate, isPending } = usePost('/admin/driver');
  const { mutate: update, isPending: updatePending } = usePatch(
    `/admin/driver/${id}`,
  );
  const { data: driverData } = useGet(
    `/admin/driver/${id}`,
    ['getHubUser'],
    undefined,
    !!id,
  );
  const form = useForm({
    initialValues: {
      firstname: '',
      lastname: '',
      middlename: '',
      email: '',
      contact_number: '',
      hub: '',
      status: 1,
    },
    validate: {
      contact_number: (value: string) =>
        value.trim().length > 0
          ? /^(09)\d{9}$/.test(value.trim())
            ? null
            : 'Invalid phone number'
          : 'Contact number is required',
    },
  });

  useEffect(() => {
    if (driverData && id) {
      form.setFieldValue('firstname', driverData?.firstname ?? '');
      form.setFieldValue('middlename', driverData?.middlename ?? '');
      form.setFieldValue('lastname', driverData?.lastname ?? '');
      form.setFieldValue('email', driverData?.email ?? '');
      form.setFieldValue('hub', driverData?.hub ?? '');
      form.setFieldValue('contact_number', driverData?.contact_number ?? '');
      form.setFieldValue('status', driverData?.status ?? '');
    }
  }, [driverData, id]);

  const handleSubmit = (values: any) => {
    console.log(values);
    const { middlename, ...newValues } = values;
    if (middlename) {
      newValues.middlename = middlename;
    }
    if (id) {
      update(newValues, {
        onSuccess: () => {
          successNotification('Successfully updated driver.');
          navigate('/drivers');
        },
        onError: (e: any) => {
          if (e?.code === 'email-is-taken') {
            errorNotification(
              'The email entered is already registered in our system.',
            );
          } else {
            errorNotification('Something went wrong while updating driver.');
          }
        },
      });
    } else {
      mutate(newValues, {
        onSuccess: () => {
          successNotification('Successfully created driver.');
          navigate('/drivers');
        },
        onError: (e: any) => {
          if (e?.code === 'email-is-taken') {
            errorNotification(
              'The email entered is already registered in our system.',
            );
          } else {
            errorNotification('Something went wrong while creating driver.');
          }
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
            onClick={() => navigate('/drivers')}
            variant="transparent"
            color="defaultBlue.9"
            leftSection={<IconChevronLeft />}
            size="compact-lg"
          >
            {id ? 'Edit Driver' : 'Create Driver'}
          </Button>
          <Flex gap={10} align={'center'}>
            <Button
              color="defaultBlue.9"
              variant="outline"
              onClick={() => navigate('/drivers')}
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
            <Grid w={'100%'}>
              <Grid.Col span={6}>
                <TextInput
                  label="Firstname"
                  placeholder="Enter Firstname"
                  required
                  {...form.getInputProps('firstname')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Middlename (Optional)"
                  placeholder="Enter Middlename"
                  {...form.getInputProps('middlename')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Lastname"
                  placeholder="Enter Lastname"
                  required
                  {...form.getInputProps('lastname')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Contact Number"
                  placeholder="09XXXXXXXXX"
                  required
                  type="number"
                  {...form.getInputProps('contact_number')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Email"
                  placeholder="Enter email"
                  required
                  type="email"
                  {...form.getInputProps('email')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <Select
                  required
                  label="Hub"
                  placeholder="Select Hub"
                  searchable
                  {...form.getInputProps('hub')}
                  data={hubSelect?.map((hub: any) => ({
                    label: hub.name,
                    value: hub._id,
                  }))}
                  allowDeselect={false}
                />
              </Grid.Col>
            </Grid>
          </Stack>
        </ContentWrapper>
      </Stack>
    </form>
  );
}

export default CreateDriver;
