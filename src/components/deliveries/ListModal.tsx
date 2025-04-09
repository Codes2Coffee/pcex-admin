import DynamicTable, { TabConfig } from '@/components/DynamicTable';
import ParcelDetailsModal from '@/components/transactions/ParcelDetailsModal';
import { useGet } from '@/hooks/react-query/react-query';
import { useParcelDetailsModal } from '@/hooks/useParcelDetailsModal';
import { getActivityLogIcon, getActivityLogType } from '@/utils';
import {
  formatIsoDate,
  formatToPeso,
  getDeliveryTypeLabel,
} from '@/utils/formatters';
import {
  ActionIcon,
  Flex,
  LoadingOverlay,
  Menu,
  Modal,
  Stack,
  Table,
  Text,
  Timeline,
} from '@mantine/core';
import { IconDotsVertical, IconEye } from '@tabler/icons-react';
import { useState } from 'react';

interface Props {
  opened: boolean;
  close: () => void;
  id: string;
}
function ListModal({ close, opened, id }: Props) {
  const { showParcelDetailsModal, viewClose, viewId, viewOpened } =
    useParcelDetailsModal();
  const [params, setParams] = useState({ search: '', limit: '', page: '' });

  const { data, isLoading, isRefetching } = useGet(
    `/admin/transport/${id}/parcel`,
    ['getParcelByTransport'],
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
  } = useGet(`/admin/transport/${id}`, ['getDeliveryDetails'], undefined, !!id);

  const detailsData = Array.isArray(details) ? details[0] : details;

  console.log('history: ', historyData);

  const rows = data?.map((par: any, index: number) => (
    <Table.Tr key={index}>
      <Table.Td>
        {par?.sender?.first_name} {par?.sender?.middle_name}{' '}
        {par?.sender?.last_name}
      </Table.Td>
      <Table.Td>
        {par?.receiver
          ? par?.receiver?.first_name +
            ' ' +
            par?.receiver?.middle_name +
            ' ' +
            par?.receiver?.last_name
          : 'N/A'}
      </Table.Td>
      <Table.Td>{formatToPeso(par?.shipping?.total)}</Table.Td>
      <Table.Td>{formatIsoDate(par?.created_at)}</Table.Td>
      <Table.Td>{par?.destination_hub ?? 'N/A'}</Table.Td>
      <Table.Td>{getDeliveryTypeLabel(par?.delivery_type ?? '')}</Table.Td>
      <Table.Td>
        <Menu>
          <Menu.Target>
            <ActionIcon variant="subtle">
              <IconDotsVertical />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>Actions</Menu.Label>
            <Menu.Item
              leftSection={<IconEye size={14} />}
              onClick={() => {
                showParcelDetailsModal(par._id);
              }}
            >
              View
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  ));
  const tabConfig: TabConfig[] = [
    {
      label: 'List',
      data: {
        docs: data,
        totalDocs: data?.length,
        pagingCounter: 0,
        totalPages: 0,
        page: 1,
      },
      loading: isLoading,
      columns: [
        'Sender',
        'Receiver',
        'Total',
        'Date',
        'Destination',
        'Shipping Type',
        'Action',
      ],
      // onSearch: (value: any) => {
      //   setParams((prev) => ({ ...prev, search: value }));
      // },
      // onSort: (value: any) => {
      //   console.log('Sort:', value);
      // },
      // onFilter: (value: any) => {
      //   console.log('Filter:', value);
      // },
      // onExport: () => {
      //   console.log('Export');
      // },
      emptyMessage: 'No Parcels to display.',
      setParams: setParams,
      params: params,
      rows: rows,
      hidePagination: true,
    },
  ];
  return (
    <Modal
      onClose={close}
      opened={opened}
      size={'xl'}
      title={
        <Text size="lg" fw={600} c={'phBlue.9'}>
          Transport Manifest
        </Text>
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
      />
      <Flex align={'center'} gap={10}>
        <Text c={'dimmed'}>{detailsData?.ref}</Text>
        <Text c={'dimmed'}>•</Text>
        <Text c={'dimmed'}>
          {detailsData?.origin?.name} - {detailsData?.destination?.name}
        </Text>
      </Flex>
      <DynamicTable tabsConfig={tabConfig} />
      <Stack mt={'lg'}>
        <Text fw={700} size="md">
          Activity Logs
        </Text>
        {historyData?.length > 0 ? (
          <Timeline
            color="red"
            active={historyData?.length - 1}
            bulletSize={25}
          >
            {historyData?.map((data: any, index: number) => (
              <Timeline.Item
                title={getActivityLogType(data?.type)}
                bullet={getActivityLogIcon(data?.type)}
                key={index}
              >
                <Text c="dimmed" size="sm">
                  {data?.user_type}:{' '}
                  {`${data?.user?.firstname} ${data?.user?.lastname}`}
                </Text>
                <Text size="xs" mt={4}>
                  {formatIsoDate(data?.updated_at)}
                </Text>
              </Timeline.Item>
            ))}
          </Timeline>
        ) : (
          <Text>No Activities.</Text>
        )}
      </Stack>
      {viewOpened && (
        <ParcelDetailsModal
          close={() => {
            viewClose();
          }}
          opened={viewOpened}
          viewId={viewId ?? ''}
        />
      )}
    </Modal>
  );
}

export default ListModal;
