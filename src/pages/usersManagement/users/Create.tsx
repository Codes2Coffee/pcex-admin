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

function CreateUser() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const id = searchParams.get('id');
  const { data: roles } = useGet('/admin/role', ['getRoles', { limit: 999 }]);
  const { data: userData } = useGet(
    `/admin/user/${id}`,
    ['getUser'],
    undefined,
    !!id,
  );
  const { mutate, isPending } = usePost('/admin/user');
  const { mutate: updateUser, isPending: updatePending } = usePatch(
    `admin/user/${id}`,
  );
  //
  const roleOptions = roles?.docs?.map((role: any) => ({
    value: role?._id,
    label: role?.name,
  }));
  // form
  const form = useForm({
    initialValues: {
      firstname: '',
      middlename: '',
      lastname: '',
      email: '',
      password: '',
      role: '',
      super_user: false,
      active: true,
    },
  });
  console.log(userData);
  useEffect(() => {
    if (userData && id) {
      form.setFieldValue('firstname', userData?.firstname ?? '');
      form.setFieldValue('middlename', userData?.middlename ?? '');
      form.setFieldValue('lastname', userData?.lastname ?? '');
      form.setFieldValue('role', userData?.role?._id ?? '');
      form.setFieldValue('email', userData?.email ?? '');
      form.setFieldValue('active', userData?.active ?? false);
      form.setFieldValue('super_user', userData?.super_user ?? false);
    }
  }, [userData]);
  //
  const handleSubmit = (values: any) => {
    console.log(values);
    const { middlename, ...newValues } = values;
    if (middlename) {
      newValues.middlename = middlename;
    }
    if (id) {
      updateUser(newValues, {
        onSuccess: () => {
          successNotification('Successfully Updated user.');
          navigate('/users');
        },
        onError: (err: any) => {
          switch (err?.code) {
            case 'email-is-taken':
              return errorNotification(
                'The email entered is already registered in our system.',
              );
            case 'unauthorized':
              return errorNotification(
                'You are not authorized to update a super admin.',
              );

            default:
              return errorNotification(
                err?.message?.[0] ??
                  `Something went wrong while updating the user.`,
              );
          }
        },
      });
    } else {
      mutate(newValues, {
        onSuccess: () => {
          successNotification('Successfully created user.');
          navigate('/users');
        },
        onError: (err: any) => {
          switch (err?.code) {
            case 'email-is-taken':
              return errorNotification(
                'The email entered is already registered in our system.',
              );
            case 'unauthorized':
              return errorNotification(
                'You are not authorized to create a super admin.',
              );

            default:
              return errorNotification(
                err?.message?.[0] ??
                  `Something went wrong while creating the user.`,
              );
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
            onClick={() => navigate('/users')}
            variant="transparent"
            color="defaultBlue.9"
            leftSection={<IconChevronLeft />}
            size="compact-lg"
          >
            {id ? 'Edit User' : 'Create User'}
          </Button>
          <Flex gap={10} align={'center'}>
            <Button
              color="defaultBlue.9"
              variant="outline"
              onClick={() => navigate('/users')}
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

              <Grid.Col span={6}>
                <Select
                  required
                  label="Role"
                  placeholder="Select User Role"
                  searchable
                  {...form.getInputProps('role')}
                  data={roleOptions}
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
                  label="Super Admin"
                  radius="lg"
                  checked={form.values.super_user}
                  onChange={(e) =>
                    form.setFieldValue('super_user', e.currentTarget.checked)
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
                  required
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

export default CreateUser;
