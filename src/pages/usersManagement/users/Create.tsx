import ContentWrapper from '@/components/ContentWrapper';
import {
  Button,
  Flex,
  Grid,
  PasswordInput,
  Select,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconChevronLeft } from '@tabler/icons-react';
import { useNavigate } from 'react-router';

function CreateUser() {
  const navigate = useNavigate();

  // form
  const form = useForm({
    initialValues: {
      firstName: '',
      middleName: '',
      lastName: '',
      phoneNumber: '',
      email: '',
      password: '',
      role: '',
      status: '',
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
            onClick={() => navigate('/users')}
            variant="transparent"
            color="defaultBlue.9"
            leftSection={<IconChevronLeft />}
            size="compact-lg"
          >
            Create User
          </Button>
          <Flex gap={10} align={'center'}>
            <Button
              color="defaultBlue.9"
              variant="outline"
              onClick={() => navigate('/users')}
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
              <Grid.Col span={6}>
                <TextInput
                  label="Firstname"
                  placeholder="Enter Firstname"
                  required
                  {...form.getInputProps('firstName')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Middlename (Optional)"
                  placeholder="Enter Middlename"
                  {...form.getInputProps('middleName')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Lastname"
                  placeholder="Enter Lastname"
                  required
                  {...form.getInputProps('lastName')}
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
                  required
                  label="Role"
                  placeholder="Select User Role"
                  searchable
                  {...form.getInputProps('role')}
                  data={[]}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <Select
                  required
                  label="Status"
                  placeholder="Select Status"
                  searchable
                  {...form.getInputProps('status')}
                  data={[]}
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
                  {...form.getInputProps('email')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <PasswordInput
                  label="Password"
                  placeholder="Enter Distributor Password"
                  required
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
