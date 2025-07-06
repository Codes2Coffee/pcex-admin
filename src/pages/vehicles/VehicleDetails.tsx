import PhotoViewWrapper from '@/components/PhotoViewWrapper';
import { useGet } from '@/hooks/react-query/react-query';
import { getVehicleStatusDisplay } from '@/utils';
import { formatIsoDateOnly, formatIsoDate } from '@/utils/formatters';
import {
  Modal,
  Text,
  Loader,
  Stack,
  Center,
  Badge,
  Group,
  Paper,
  Box,
  Image,
  ActionIcon,
  SimpleGrid,
} from '@mantine/core';
import { IconInfoCircle, IconPhoto, IconPencil } from '@tabler/icons-react';
import { useNavigate } from 'react-router';

interface Props {
  opened: boolean;
  onClose: () => void;
  id: string;
}

function VehicleDetails({ id, onClose, opened }: Props) {
  const navigate = useNavigate();
  const { data, isLoading } = useGet(
    `/admin/vehicle/${id}`,
    [`getVehicleDetails-${id}`],
    undefined,
    !!id,
  );

  const handleEdit = () => {
    navigate(`edit?id=${id}`);
    onClose();
  };

  if (isLoading) {
    return (
      <Modal onClose={onClose} opened={opened} title="Vehicle Details">
        <Center h={200}>
          <Loader type="dots" />
        </Center>
      </Modal>
    );
  }

  if (!data) {
    return (
      <Modal onClose={onClose} opened={opened} title="Vehicle Details">
        <Text>No data available</Text>
      </Modal>
    );
  }

  const vehicle = data;

  return (
    <Modal
      onClose={onClose}
      opened={opened}
      title={
        <Group justify="space-between">
          <Text size="lg" fw={600} c="phBlue.9">
            Vehicle Details
          </Text>
          <ActionIcon
            variant="subtle"
            color="blue"
            onClick={handleEdit}
            aria-label="Edit vehicle"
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
            {vehicle.image && (
              <PhotoViewWrapper src={vehicle.image}>
                <Box style={{ cursor: 'pointer' }}>
                  <Image
                    src={vehicle.image}
                    alt={vehicle.name}
                    width={120}
                    height={120}
                    radius="sm"
                    fallbackSrc="https://firebasestorage.googleapis.com/v0/b/pcex-dev-c8f0b.firebasestorage.app/o/1.png?alt=media&token=eb05d122-6870-432d-afb2-8c1a8931e284"
                  />
                </Box>
              </PhotoViewWrapper>
            )}
            <Box style={{ flex: 1 }}>
              <Group justify="space-between" mb="sm">
                <Text size="xl" fw={700}>
                  {vehicle.name}
                </Text>
                <Badge color={getVehicleStatusDisplay(vehicle.status).color}>
                  {getVehicleStatusDisplay(vehicle.status).label}
                </Badge>
              </Group>

              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                <Box>
                  <Text size="sm" c="dimmed">
                    Brand
                  </Text>
                  <Text fw={500}>{vehicle.brand}</Text>
                </Box>
                <Box>
                  <Text size="sm" c="dimmed">
                    Model
                  </Text>
                  <Text fw={500}>{vehicle.model}</Text>
                </Box>
                <Box>
                  <Text size="sm" c="dimmed">
                    Color
                  </Text>
                  <Group gap="xs">
                    <Box
                      w={16}
                      h={16}
                      style={{
                        backgroundColor: vehicle.color,
                        borderRadius: '50%',
                      }}
                    />
                    <Text fw={500}>{vehicle.color}</Text>
                  </Group>
                </Box>
              </SimpleGrid>
            </Box>
          </Group>
        </Paper>

        {/* Registration Information */}
        <Paper withBorder p="md" radius="md">
          <Group gap="xs" mb="xs">
            <IconInfoCircle size={18} />
            <Text fw={600}>Registration Information</Text>
          </Group>

          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            <Box>
              <Text size="sm" c="dimmed">
                Registration Date
              </Text>
              <Text fw={500}>
                {formatIsoDateOnly(vehicle.registration_date)}
              </Text>
            </Box>
            <Box>
              <Text size="sm" c="dimmed">
                OR/CR Expiry
              </Text>
              <Text fw={500}>{formatIsoDateOnly(vehicle.or_cr_expiry)}</Text>
            </Box>
            <Box>
              <Text size="sm" c="dimmed">
                Insurance Expiry
              </Text>
              <Text fw={500}>
                {formatIsoDateOnly(vehicle.insurance_expiry)}
              </Text>
            </Box>
            <Box>
              <Text size="sm" c="dimmed">
                Purchased Date
              </Text>
              <Text fw={500}>{formatIsoDateOnly(vehicle.purchased_date)}</Text>
            </Box>
          </SimpleGrid>
        </Paper>

        {/* Vehicle Image Section */}
        {vehicle.image && (
          <Paper withBorder p="md" radius="md">
            <Group gap="xs" mb="xs">
              <IconPhoto size={18} />
              <Text fw={600}>Vehicle Image</Text>
            </Group>
            <PhotoViewWrapper src={vehicle.image}>
              <Box style={{ cursor: 'pointer' }}>
                <Image
                  src={vehicle.image}
                  alt={vehicle.name}
                  radius="sm"
                  height={300}
                  fallbackSrc="https://firebasestorage.googleapis.com/v0/b/pcex-dev-c8f0b.firebasestorage.app/o/1.png?alt=media&token=eb05d122-6870-432d-afb2-8c1a8931e284"
                />
              </Box>
            </PhotoViewWrapper>
          </Paper>
        )}

        {/* Rejection Notes */}
        {vehicle.rejection_notes && (
          <Paper withBorder p="md" radius="md">
            <Group gap="xs" mb="xs">
              <IconInfoCircle size={18} color="red" />
              <Text fw={600} c="red">
                Rejection Notes
              </Text>
            </Group>
            <Text style={{ whiteSpace: 'pre-line' }} c="red">
              {vehicle.rejection_notes}
            </Text>
          </Paper>
        )}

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
              <Text fw={500}>{formatIsoDate(vehicle.created_at)}</Text>
            </Box>
            <Box>
              <Text size="sm" c="dimmed">
                Last Updated
              </Text>
              <Text fw={500}>{formatIsoDate(vehicle.updated_at)}</Text>
            </Box>
          </SimpleGrid>
        </Paper>
      </Stack>
    </Modal>
  );
}

export default VehicleDetails;
