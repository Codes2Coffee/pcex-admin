import {
  Button,
  Flex,
  Grid,
  Select,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { IconChevronLeft } from '@tabler/icons-react';
import ContentWrapper from '../../../components/ContentWrapper';
import { useNavigate } from 'react-router';

function CreateDistributor() {
  const navigate = useNavigate();
  return (
    <form action="">
      <Stack px={50} mt={50} gap={40}>
        <Flex justify={'space-between'} align={'center'}>
          <Button
            onClick={() => navigate(-1)}
            variant="transparent"
            color="dark"
            leftSection={<IconChevronLeft />}
            size="compact-lg"
          >
            Create Distributor
          </Button>
          <Flex gap={10} align={'center'}>
            <Button color="dark" variant="outline">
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
                <TextInput label="Firstname" placeholder="Enter Firstname" />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Middlename(Optional)"
                  placeholder="Enter Middlename"
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput label="Lastname" placeholder="Enter Lastname" />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Phone Number"
                  placeholder="Enter Phone number"
                  type="number"
                />
              </Grid.Col>
              <Grid.Col span={12}>
                <TextInput
                  label="Email Address"
                  placeholder="Enter Email Address"
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <Select
                  label="Region"
                  placeholder="Select Region"
                  searchable
                  data={[]}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <Select
                  label="Province"
                  placeholder="Select Province"
                  searchable
                  data={[]}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <Select
                  label="City"
                  placeholder="Select City"
                  searchable
                  data={[]}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <Select
                  label="Barangay"
                  placeholder="Select Barangay"
                  searchable
                  data={[]}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <Select
                  label="Account Type"
                  placeholder="Select Account Type"
                  searchable
                  data={[]}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <Select
                  label="Status"
                  placeholder="Select Status"
                  searchable
                  data={[]}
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
