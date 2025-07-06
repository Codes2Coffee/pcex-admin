import DynamicTable, { TabConfig } from '@/components/DynamicTable';
import { useGet } from '@/hooks/react-query/react-query';
import {
  formatIsoDate,
  formatToPeso,
  getDeliveryTypeLabel,
} from '@/utils/formatters';
import {
  ActionIcon,
  Badge,
  Box,
  Group,
  LoadingOverlay,
  Menu,
  Modal,
  Paper,
  Stack,
  Table,
  Text,
  Timeline,
  Tooltip,
  useMantineTheme,
} from '@mantine/core';
import {
  IconDotsVertical,
  IconEye,
  IconInfoCircle,
  IconTruck,
} from '@tabler/icons-react';
import { useState } from 'react';
import ParcelDetailsModal from '../transactions/ParcelDetailsModal';
import { useParcelDetailsModal } from '@/hooks/useParcelDetailsModal';
import {
  getActivityLogIcon,
  getActivityLogType,
  getDeliveryStatus,
} from '@/utils';
import { CopyButton } from '@mantine/core';
import { IconCheck, IconCopy } from '@tabler/icons-react';

interface Props {
  opened: boolean;
  close: () => void;
  id: string;
}

function ListModal({ close, opened, id }: Props) {
  const theme = useMantineTheme();
  const [params, setParams] = useState({ search: '', limit: '', page: '' });

  const { data, isLoading, isRefetching } = useGet(
    `/admin/transport/${id}/parcel`,
    ['getParcelsByTransport'],
    params,
    !!id,
  );

  const {
    data: historyData,
    isLoading: historyLoading,
    isRefetching: historyRefetching,
  } = useGet(
    `/admin/transport/${id}/history`,
    ['getDeliveryHistory'],
    undefined,
    !!id,
  );

  const {
    data: details,
    isLoading: detailsLoading,
    isRefetching: detailsRefetching,
  } = useGet(
    `/admin/transport/${id}`,
    ['getDeliveryDetails', id],
    undefined,
    !!id,
  );

  const detailsData = Array.isArray(details) ? details[0] : details;

  const { showParcelDetailsModal, viewClose, viewId, viewOpened } =
    useParcelDetailsModal();

  const rows = data?.map((par: any, index: number) => (
    <Table.Tr key={index}>
      <Table.Td>
        <Group gap="xs">
          {par?.tracking_number ?? 'N/A'}
          <CopyButton value={par?.tracking_number ?? ''}>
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
      <Table.Td>{par?.sender ?? '-'}</Table.Td>
      <Table.Td>{par?.receiver ?? '-'}</Table.Td>
      <Table.Td>{formatToPeso(par?.shipping?.total)}</Table.Td>
      <Table.Td>{formatIsoDate(par?.created_at)}</Table.Td>
      <Table.Td>{par?.destination_hub ?? '-'}</Table.Td>
      <Table.Td>{getDeliveryTypeLabel(par?.delivery_type ?? '')}</Table.Td>
      <Table.Td>
        <Menu position="bottom-end" withArrow>
          <Menu.Target>
            <ActionIcon variant="subtle">
              <IconDotsVertical />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>Parcel Actions</Menu.Label>
            <Menu.Item
              leftSection={<IconEye size={14} />}
              onClick={() => showParcelDetailsModal(par._id)}
            >
              View Details
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  ));

  const handleColumnSort = (key: string, direction: 'asc' | 'desc') => {
    setParams((prev) => ({ ...prev, sort: `${key}:${direction}` }));
  };

  const tabConfig: TabConfig[] = [
    {
      label: 'Parcel List',
      data: {
        docs: data,
        totalDocs: data?.length,
        pagingCounter: 0,
        totalPages: 0,
        page: 1,
      },
      loading: isLoading,
      columns: [
        {
          label: 'Tracking No.',
          key: 'tracking_number',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Sender',
          key: 'sender',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Receiver',
          key: 'receiver',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Total',
          key: 'shipping.total',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Date',
          key: 'created_at',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Destination',
          key: 'destination',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Shipping Type',
          key: 'delivery_type',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Actions',
          key: 'actions',
          sortable: false,
        },
      ],
      emptyMessage: (
        <Stack align="center" py="xl">
          <IconInfoCircle size={40} color={theme.colors.gray[5]} />
          <Text c="dimmed">No parcels found in this transport</Text>
        </Stack>
      ),
      setParams: setParams,
      params: params,
      rows: rows,
      hidePagination: true,
      scrollable: true,
      minWidth: 1200,
    },
  ];

  return (
    <Modal
      onClose={close}
      opened={opened}
      size={'xl'}
      title={
        <Group justify="space-between" align="center">
          <Text size="lg" fw={600} c="phBlue.9">
            Transport Manifest
          </Text>
          <Group>
            {detailsData?.status ? (
              <Badge color={getDeliveryStatus(detailsData.status).color}>
                {getDeliveryStatus(detailsData.status).label}
              </Badge>
            ) : (
              'N/A'
            )}
          </Group>
        </Group>
      }
    >
      <LoadingOverlay
        visible={
          isLoading ||
          historyLoading ||
          detailsLoading ||
          isRefetching ||
          historyRefetching ||
          detailsRefetching
        }
        zIndex={1000}
        overlayProps={{ radius: 'sm', blur: 2 }}
        loaderProps={{ type: 'dots' }}
      />

      {/* Transport Summary Card */}
      <Paper withBorder p="md" radius="md" mb="md">
        <Group justify="space-between">
          <Box>
            <Text size="sm" c="dimmed">
              Transport Reference
            </Text>
            <Group gap="xs">
              <Text fw={600}>{detailsData?.ref}</Text>
              <CopyButton value={detailsData?.ref || ''}>
                {({ copied, copy }) => (
                  <Tooltip label={copied ? 'Copied!' : 'Copy reference'}>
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
              Route
            </Text>
            <Text fw={600}>
              {detailsData?.origin?.name} → {detailsData?.destination?.name}
            </Text>
          </Box>
          <Group gap="xl">
            <Box>
              <Text size="sm" c="dimmed">
                Vehicle
              </Text>
              <Group gap="xs">
                <IconTruck size={16} />
                <Text fw={600}>{detailsData?.vehicle || 'Not assigned'}</Text>
              </Group>
            </Box>
          </Group>
        </Group>
      </Paper>

      {/* Parcels Table */}
      <DynamicTable tabsConfig={tabConfig} />

      {/* Activity Logs */}
      <Paper withBorder p="md" radius="md" mt="lg">
        <Text fw={700} size="md" mb="sm">
          Activity Logs
        </Text>
        {historyData?.length > 0 ? (
          <Timeline
            active={historyData?.length - 1}
            bulletSize={24}
            lineWidth={2}
          >
            {historyData?.map((data: any, index: number) => (
              <Timeline.Item
                key={index}
                bullet={getActivityLogIcon(data?.type)}
                title={<Text fw={500}>{getActivityLogType(data?.type)}</Text>}
              >
                {data?.user && (
                  <Text c="dimmed" size="sm">
                    User: {data?.user?.firstname} {data?.user?.lastname}
                  </Text>
                )}
                {data?.hub && (
                  <Text c="dimmed" size="sm">
                    Hub: {data?.hub?.name}
                  </Text>
                )}

                <Text size="xs" mt={4}>
                  {formatIsoDate(data?.updated_at)}
                </Text>
                {data?.notes && (
                  <Text size="sm" mt={4} c="dimmed">
                    Note: {data.notes}
                  </Text>
                )}
              </Timeline.Item>
            ))}
          </Timeline>
        ) : (
          <Text c="dimmed" ta="center" py="sm">
            No activity logs available
          </Text>
        )}
      </Paper>

      {/* Parcel Details Modal */}
      {viewOpened && (
        <ParcelDetailsModal
          close={viewClose}
          opened={viewOpened}
          viewId={viewId ?? ''}
        />
      )}
    </Modal>
  );
}

export default ListModal;
