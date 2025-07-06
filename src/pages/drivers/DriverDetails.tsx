import PhotoViewWrapper from '@/components/PhotoViewWrapper';
import { useGet } from '@/hooks/react-query/react-query';
import { formatIsoDateOnly, formatIsoDate } from '@/utils/formatters';
import {
  Modal,
  Text,
  Loader,
  Stack,
  Center,
  Badge,
  Group,
  Divider,
  Paper,
  Box,
  SimpleGrid,
  Image,
  Avatar,
  ActionIcon,
} from '@mantine/core';
import { IconInfoCircle, IconPencil, IconPhoto } from '@tabler/icons-react';
import { useNavigate } from 'react-router';

interface Props {
  opened: boolean;
  onClose: () => void;
  id: string;
}

function DriverDetails({ id, onClose, opened }: Props) {
  const navigate = useNavigate();
  const { data, isLoading } = useGet(
    `/admin/driver/${id}`,
    [`getDriverDetails-${id}`],
    undefined,
    !!id,
  );
  const handleEdit = () => {
    navigate(`edit?id=${id}`);
    onClose();
  };

  if (isLoading) {
    return (
      <Modal onClose={onClose} opened={opened} title="Driver Details">
        <Center h={200}>
          <Loader type="dots" />
        </Center>
      </Modal>
    );
  }

  if (!data) {
    return (
      <Modal onClose={onClose} opened={opened} title="Driver Details">
        <Text>No data available</Text>
      </Modal>
    );
  }

  const driver = data;

  return (
    <Modal
      onClose={onClose}
      opened={opened}
      title={
        <Group justify="space-between">
          <Text size="lg" fw={600} c="phBlue.9">
            Driver Details
          </Text>
          <ActionIcon
            variant="subtle"
            color="blue"
            onClick={handleEdit}
            aria-label="Edit driver"
          >
            <IconPencil size={20} />
          </ActionIcon>
        </Group>
      }
      size="lg"
      centered
    >
      <Stack gap="md">
        {/* Basic Information Section */}
        <Paper withBorder p="md" radius="md">
          <Group align="flex-start" gap="lg">
            <Avatar
              src={null}
              alt={`${driver.firstname} ${driver.lastname}`}
              size={100}
              radius="md"
            >
              {driver.firstname.charAt(0)}
              {driver.lastname.charAt(0)}
            </Avatar>

            <Box style={{ flex: 1 }}>
              <Group justify="space-between" mb="sm">
                <Text size="xl" fw={700}>
                  {driver.firstname} {driver.middlename} {driver.lastname}
                </Text>
                <Badge color={driver?.status === 1 ? 'green' : 'red'}>
                  {driver?.status === 1 ? 'Active' : 'Disabled'}
                </Badge>
              </Group>

              <Group grow>
                <Box>
                  <Text size="sm" c="dimmed">
                    Email
                  </Text>
                  <Text fw={500}>{driver.email}</Text>
                </Box>
                <Box>
                  <Text size="sm" c="dimmed">
                    Contact Number
                  </Text>
                  <Text fw={500}>{driver.contact_number}</Text>
                </Box>
              </Group>

              <Box mt="sm">
                <Text size="sm" c="dimmed">
                  Address
                </Text>
                <Text fw={500}>{driver.address}</Text>
              </Box>
            </Box>
          </Group>
        </Paper>

        {/* License Information */}
        <Paper withBorder p="md" radius="md">
          <Group gap="xs" mb="xs">
            <IconInfoCircle size={18} />
            <Text fw={600}>Driver's License Information</Text>
          </Group>

          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md" mb="md">
            <Box>
              <Text size="sm" c="dimmed">
                License Number
              </Text>
              <Text fw={500}>{driver.license.number}</Text>
            </Box>
            <Box>
              <Text size="sm" c="dimmed">
                Date Issued
              </Text>
              <Text fw={500}>
                {formatIsoDateOnly(driver.license.date_issued)}
              </Text>
            </Box>
            <Box>
              <Text size="sm" c="dimmed">
                Expiry Date
              </Text>
              <Text fw={500}>
                {formatIsoDateOnly(driver.license.expiry_date)}
              </Text>
            </Box>
          </SimpleGrid>

          <Divider my="sm" />

          <Group gap="xs" mb="xs">
            <IconPhoto size={18} />
            <Text fw={600}>License Images</Text>
          </Group>

          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <PhotoViewWrapper src={driver.license.image_front}>
              <Box style={{ cursor: 'pointer' }}>
                <Image
                  src={driver.license.image_front}
                  alt="License Front"
                  radius="sm"
                  height={180}
                  fallbackSrc="https://firebasestorage.googleapis.com/v0/b/pcex-dev-c8f0b.firebasestorage.app/o/1.png?alt=media&token=eb05d122-6870-432d-afb2-8c1a8931e284"
                />
                <Text size="sm" c="dimmed" mt={4} ta="center">
                  Front Side
                </Text>
              </Box>
            </PhotoViewWrapper>

            <PhotoViewWrapper src={driver.license.image_back}>
              <Box style={{ cursor: 'pointer' }}>
                <Image
                  src={driver.license.image_back}
                  alt="License Back"
                  radius="sm"
                  height={180}
                  fallbackSrc="https://firebasestorage.googleapis.com/v0/b/pcex-dev-c8f0b.firebasestorage.app/o/1.png?alt=media&token=eb05d122-6870-432d-afb2-8c1a8931e284"
                />
                <Text size="sm" c="dimmed" mt={4} ta="center">
                  Back Side
                </Text>
              </Box>
            </PhotoViewWrapper>
          </SimpleGrid>
        </Paper>

        {/* Clearances Section */}
        <Paper withBorder p="md" radius="md">
          <Group gap="xs" mb="xs">
            <IconInfoCircle size={18} />
            <Text fw={600}>Clearances</Text>
          </Group>

          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            {driver.nbi_clearance && (
              <PhotoViewWrapper src={driver.nbi_clearance}>
                <Box style={{ cursor: 'pointer' }}>
                  <Image
                    src={driver.nbi_clearance}
                    alt="NBI Clearance"
                    radius="sm"
                    height={180}
                    fallbackSrc="https://firebasestorage.googleapis.com/v0/b/pcex-dev-c8f0b.firebasestorage.app/o/1.png?alt=media&token=eb05d122-6870-432d-afb2-8c1a8931e284"
                  />
                  <Text size="sm" c="dimmed" mt={4} ta="center">
                    NBI Clearance
                  </Text>
                </Box>
              </PhotoViewWrapper>
            )}

            {driver.police_clearance && (
              <PhotoViewWrapper src={driver.police_clearance}>
                <Box style={{ cursor: 'pointer' }}>
                  <Image
                    src={driver.police_clearance}
                    alt="Police Clearance"
                    radius="sm"
                    height={180}
                    fallbackSrc="https://firebasestorage.googleapis.com/v0/b/pcex-dev-c8f0b.firebasestorage.app/o/1.png?alt=media&token=eb05d122-6870-432d-afb2-8c1a8931e284"
                  />
                  <Text size="sm" c="dimmed" mt={4} ta="center">
                    Police Clearance
                  </Text>
                </Box>
              </PhotoViewWrapper>
            )}
          </SimpleGrid>
        </Paper>

        {/* Metadata Section */}
        <Paper withBorder p="md" radius="md">
          <Group gap="xs" mb="xs">
            <IconInfoCircle size={18} />
            <Text fw={600}>Metadata</Text>
          </Group>

          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <Box>
              <Text size="sm" c="dimmed">
                Created At
              </Text>
              <Text fw={500}>{formatIsoDate(driver.created_at)}</Text>
            </Box>
            <Box>
              <Text size="sm" c="dimmed">
                Last Updated
              </Text>
              <Text fw={500}>{formatIsoDate(driver.updated_at)}</Text>
            </Box>
          </SimpleGrid>
        </Paper>
      </Stack>
    </Modal>
  );
}

export default DriverDetails;
