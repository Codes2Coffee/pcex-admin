import { useGet, usePatch } from '@/hooks/react-query/react-query';
import { getRemittanceStatusInfo } from '@/utils';
import { formatToPeso } from '@/utils/formatters';
import {
  Modal,
  Text,
  Table,
  Loader,
  Stack,
  Center,
  Badge,
  Group,
  Divider,
  Paper,
  Box,
  CopyButton,
  ActionIcon,
  Tooltip,
  Button,
  Textarea,
  SimpleGrid,
  Image,
  Select,
} from '@mantine/core';
import { useMemo, useState } from 'react';
import {
  IconAlertTriangle,
  IconCheck,
  IconCopy,
  IconInfoCircle,
  IconPhoto,
  IconX,
} from '@tabler/icons-react';
import PhotoViewWrapper from '../PhotoViewWrapper';
import { errorNotification, successNotification } from '@/helpers/notification';
import Can from '../Can';
import { PermissionAdminModules } from '@/constants/permissions';

interface Props {
  close: () => void;
  opened: boolean;
  id: string;
  date: string;
  refetch: () => void;
}

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'for_approval', label: 'For Approval' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

function RemitDetailsModal({ close, id, opened, date, refetch }: Props) {
  const { data, isLoading, isRefetching } = useGet(`/admin/remittance/${id}`, [
    'getRemittanceId',
  ]);
  const [statusModalOpened, setStatusModalOpened] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const { mutate, isPending } = usePatch(`/admin/remittance/${id}`);

  const details = useMemo(() => {
    if (Array.isArray(data)) {
      return data[0];
    }
    return data;
  }, [data]);

  const handleStatusChange = async () => {
    if (!selectedStatus) return;

    const payload = {
      status: selectedStatus,
      ...(selectedStatus === 'rejected' && {
        rejection_reason: rejectionReason,
      }),
    };

    mutate(payload, {
      onSuccess: () => {
        successNotification(
          `Successfully updated remittance status to ${selectedStatus}.`,
        );
        setStatusModalOpened(false);
        setSelectedStatus(null);
        setRejectionReason('');
        refetch();
        close();
      },
      onError: (e: any) => {
        errorNotification(
          `Something went wrong while updating remittance. ${e?.code ?? ''}`,
        );
      },
    });
  };

  if (isLoading || isRefetching) {
    return (
      <Modal onClose={close} opened={opened} title="Remittance Details">
        <Center h={200}>
          <Loader type="dots" />
        </Center>
      </Modal>
    );
  }

  if (!details) {
    return (
      <Modal onClose={close} opened={opened} title="Remittance Details">
        <Text>No data available</Text>
      </Modal>
    );
  }

  // const showStatusChangeButton =
  //   details.status !== 'approved' && details.status !== 'rejected';
  const showRemittanceDocs =
    details?.remit_docs && details.remit_docs.length > 0;

  const rows = details.parcels.map((parcel: any) => (
    <Table.Tr key={parcel._id ?? Math.random().toString(36)}>
      <Table.Td>
        <Group gap="xs">
          {parcel.tracking_number ?? '-'}
          <CopyButton value={parcel.tracking_number}>
            {({ copied, copy }) => (
              <Tooltip label={copied ? 'Copied!' : 'Copy tracking number'}>
                <ActionIcon variant="subtle" size="sm" onClick={copy}>
                  {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
                </ActionIcon>
              </Tooltip>
            )}
          </CopyButton>
        </Group>
      </Table.Td>
      <Table.Td>{formatToPeso(parcel.shipping)}</Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      {/* Main Modal */}
      <Modal
        onClose={close}
        opened={opened}
        title={
          <Text size="lg" fw={600} c="phBlue.9">
            Remittance Details ({date})
          </Text>
        }
        size="lg"
        centered
      >
        <Stack gap="md">
          {/* Summary Section */}
          <Paper withBorder p="md" radius="md">
            <Group justify="space-between">
              <Box>
                <Text size="sm" c="dimmed">
                  Remittance ID
                </Text>
                <Group gap="xs">
                  <Text fw={600}>{id}</Text>
                  <CopyButton value={id}>
                    {({ copied, copy }) => (
                      <Tooltip label={copied ? 'Copied!' : 'Copy ID'}>
                        <ActionIcon variant="subtle" size="sm" onClick={copy}>
                          {copied ? (
                            <IconCheck size={14} />
                          ) : (
                            <IconCopy size={14} />
                          )}
                        </ActionIcon>
                      </Tooltip>
                    )}
                  </CopyButton>
                </Group>
              </Box>
              <Box>
                <Text size="sm" c="dimmed">
                  Status
                </Text>
                <Group gap="xs" align="center">
                  <Badge
                    color={getRemittanceStatusInfo(details.status).color}
                    variant="light"
                    size="lg"
                  >
                    {getRemittanceStatusInfo(details.status).label}
                  </Badge>
                  {details?.overdue && (
                    <Badge
                      color="orange"
                      variant="light"
                      size="lg"
                      leftSection={<IconAlertTriangle size={14} />}
                    >
                      Overdue
                    </Badge>
                  )}
                </Group>
              </Box>
            </Group>
          </Paper>

          {/* Financial Overview */}
          <Paper withBorder p="md" radius="md">
            <Group grow>
              <Box>
                <Text size="sm" c="dimmed">
                  Total Profit
                </Text>
                <Text fw={700} size="xl">
                  {formatToPeso(details.total_profit)}
                </Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed">
                  Total Parcels
                </Text>
                <Text fw={700} size="xl">
                  {details.parcels.length}
                </Text>
              </Box>
            </Group>
          </Paper>

          {/* Remittance Documents */}
          {showRemittanceDocs && (
            <Paper withBorder p="md" radius="md">
              <Group gap="xs" mb="xs">
                <IconPhoto size={18} />
                <Text fw={600}>Remittance Documents</Text>
              </Group>
              <SimpleGrid cols={{ base: 1, lg: 2 }}>
                {details.remit_docs.map((url: string, index: number) => (
                  <PhotoViewWrapper key={index} src={url}>
                    <Box
                      style={{
                        cursor: 'pointer',
                      }}
                    >
                      <Image
                        src={url}
                        alt={`Remittance document ${index + 1}`}
                        radius="sm"
                        fallbackSrc={
                          'https://firebasestorage.googleapis.com/v0/b/pcex-dev-c8f0b.firebasestorage.app/o/1.png?alt=media&token=eb05d122-6870-432d-afb2-8c1a8931e284'
                        }
                      />
                      <Text size="sm" c="dimmed" mt={4} ta={'center'}>
                        Document {index + 1}
                      </Text>
                    </Box>
                  </PhotoViewWrapper>
                ))}
              </SimpleGrid>
            </Paper>
          )}

          {/* Remarks Section */}
          {details.remarks && (
            <Paper withBorder p="md" radius="md">
              <Group gap="xs" mb="xs">
                <IconInfoCircle size={18} />
                <Text fw={600}>Remarks</Text>
              </Group>
              <Text style={{ whiteSpace: 'pre-line' }}>{details.remarks}</Text>
            </Paper>
          )}

          {details.status === 'rejected' && details.rejection_reason && (
            <Paper withBorder p="md" radius="md">
              <Group gap="xs" mb="xs">
                <IconX size={18} color="red" />
                <Text fw={600} c="red">
                  Rejection Reason
                </Text>
              </Group>
              <Text style={{ whiteSpace: 'pre-line' }} c="red">
                {details.rejection_reason}
              </Text>
            </Paper>
          )}

          {/* Status Change Button */}
          <Can I={PermissionAdminModules.remittance.UPDATE}>
            <Paper withBorder p="md" radius="md" bg="gray.0">
              <Center>
                <Button
                  onClick={() => setStatusModalOpened(true)}
                  variant="outline"
                >
                  Update Remittance Status
                </Button>
              </Center>
            </Paper>
          </Can>

          <Divider label="Parcel Details" labelPosition="center" />

          {/* Parcels Table */}
          <Box style={{ overflow: 'auto' }}>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Tracking Number</Table.Th>
                  <Table.Th>Shipping Fee</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>{rows}</Table.Tbody>
            </Table>
          </Box>
        </Stack>
      </Modal>

      {/* Status Change Modal */}
      <Modal
        opened={statusModalOpened}
        onClose={() => {
          setStatusModalOpened(false);
          setSelectedStatus(null);
          setRejectionReason('');
        }}
        title="Update Remittance Status"
        centered
      >
        <Stack gap="md">
          <Select
            label="Select new status"
            placeholder="Choose status"
            data={STATUS_OPTIONS}
            value={selectedStatus}
            onChange={setSelectedStatus}
            required
          />

          {selectedStatus === 'rejected' && (
            <Textarea
              label="Reason for rejection"
              placeholder="Enter the reason for rejecting this remittance"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.currentTarget.value)}
              required
            />
          )}

          <Group justify="flex-end" mt="md">
            <Button
              variant="outline"
              onClick={() => {
                setStatusModalOpened(false);
                setSelectedStatus(null);
                setRejectionReason('');
              }}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleStatusChange}
              disabled={
                !selectedStatus ||
                (selectedStatus === 'rejected' && !rejectionReason.trim()) ||
                isPending
              }
              loading={isPending}
            >
              Confirm Status Change
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}

export default RemitDetailsModal;
