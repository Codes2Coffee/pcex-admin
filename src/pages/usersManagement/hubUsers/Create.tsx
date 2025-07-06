import ContentWrapper from '@/components/ContentWrapper';
import { errorNotification, successNotification } from '@/helpers/notification';
import { useGet, usePatch, usePost } from '@/hooks/react-query/react-query';
import {
  Button,
  Flex,
  Grid,
  PasswordInput,
  Select,
  Stack,
  Switch,
  Text,
  TextInput,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconChevronLeft } from '@tabler/icons-react';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';

function CreateHubUser() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const id = searchParams.get('id');
  const { data: hubSelect } = useGet('/admin/hub/select', ['getHubSelect']);
  const { mutate, isPending } = usePost('/admin/hub-user');
  const { mutate: update, isPending: updatePending } = usePatch(
    `/admin/hub-user/${id}`,
  );
  const { data: hubUserData } = useGet(
    `/admin/hub-user/${id}`,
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
      password: '',
      hub: '',
      admin: false,
      // role: '',
      active: true,
    },
  });
  console.log('hubuserdata: ', hubUserData);
  useEffect(() => {
    if (hubUserData && id) {
      form.setFieldValue('firstname', hubUserData?.firstname ?? '');
      form.setFieldValue('middlename', hubUserData?.middlename ?? '');
      form.setFieldValue('lastname', hubUserData?.lastname ?? '');
      form.setFieldValue('email', hubUserData?.email ?? '');
      form.setFieldValue('hub', hubUserData?.hub ?? '');
      form.setFieldValue('active', hubUserData?.active ?? '');
      form.setFieldValue('admin', hubUserData?.admin ?? '');
    }
  }, [hubUserData, id]);

  const handleSubmit = (values: any) => {
    console.log(values);
    const { middlename, ...newValues } = values;
    // if (middlename) {
    newValues.middlename = middlename;
    // }
    if (id) {
      update(newValues, {
        onSuccess: () => {
          successNotification('Successfully updated hub user.');
          navigate('/hub-users');
        },
        onError: (e: any) => {
          if (e?.code === 'email-is-taken') {
            errorNotification(
              'The email entered is already registered in our system.',
            );
          } else if (e?.message && Array.isArray(e?.message)) {
            errorNotification(e?.message[0]);
          } else {
            errorNotification('Something went wrong while updating hub user.');
          }
        },
      });
    } else {
      mutate(newValues, {
        onSuccess: () => {
          successNotification('Successfully created hub user.');
          navigate('/hub-users');
        },
        onError: (e: any) => {
          if (e?.code === 'email-is-taken') {
            errorNotification(
              'The email entered is already registered in our system.',
            );
          } else if (e?.message && Array.isArray(e?.message)) {
            errorNotification(e?.message[0]);
          } else {
            errorNotification('Something went wrong while creating hub user.');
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
            onClick={() => navigate('/hub-users')}
            variant="transparent"
            color="defaultBlue.9"
            leftSection={<IconChevronLeft />}
            size="compact-lg"
          >
            {id ? 'Edit Hub User' : 'Create Hub User'}
          </Button>
          <Flex gap={10} align={'center'}>
            <Button
              color="defaultBlue.9"
              variant="outline"
              onClick={() => navigate('/hub-users')}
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
              Account Details
            </Text>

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

              {/* <Grid.Col span={6}>
                <Select
                  required
                  label="Role"
                  placeholder="Select User Role"
                  searchable
                  {...form.getInputProps('role')}
                  data={[]}
                  allowDeselect={false}
                />
              </Grid.Col> */}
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
              <Grid.Col span={6}>
                <Switch
                  color="phBlue.9"
                  label="Enabled"
                  radius="lg"
                  checked={form.values.active}
                  onChange={(e) =>
                    form.setFieldValue('active', e.currentTarget.checked)
                  }
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <Switch
                  color="phBlue.9"
                  label="Admin"
                  radius="lg"
                  checked={form.values.admin}
                  onChange={(e) =>
                    form.setFieldValue('admin', e.currentTarget.checked)
                  }
                />
              </Grid.Col>
            </Grid>
            <Text size="md" fw={600} mt={'md'}>
              Account Credentials
            </Text>
            <Grid w={'100%'}>
              <Grid.Col span={6}>
                <TextInput
                  label="Email Address"
                  placeholder="Enter Email Address"
                  required
                  autoComplete="off"
                  {...form.getInputProps('email')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <PasswordInput
                  label="Password"
                  placeholder="Enter Distributor Password"
                  required={!id}
                  autoComplete="off"
                  {...form.getInputProps('password')}
                />
              </Grid.Col>
            </Grid>
          </Stack>
        </ContentWrapper>
      </Stack>
    </form>
  );
}

export default CreateHubUser;
