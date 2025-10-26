import ContentWrapper from '@/components/ContentWrapper';
import DynamicTable, { TabConfig } from '@/components/DynamicTable';
import ParcelDetailsModal from '@/components/transactions/ParcelDetailsModal';
import { useGet } from '@/hooks/react-query/react-query';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { useParcelDetailsModal } from '@/hooks/useParcelDetailsModal';
import { getParcelStatus } from '@/utils';
import { formatIsoDate, formatToPeso } from '@/utils/formatters';
import { ActionIcon, Badge, Menu, Table } from '@mantine/core';
import { IconDotsVertical, IconEye } from '@tabler/icons-react';
import { useState } from 'react';
// import { useNavigate } from 'react-router';

function BookingHistory() {
  useDashboardSelector('history');
  const { showParcelDetailsModal, viewClose, viewId, viewOpened } =
    useParcelDetailsModal();
  // const navigate = useNavigate();
  const [activeParams, setActiveParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$gt:3',
  });
  const [completedParams, setCompletedParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$lt:2',
  });
  const { data: activeData, isLoading: activeLoading } = useGet(
    '/admin/parcel',
    ['getActiveParcels'],
    activeParams,
  );
  const { data: completedData, isLoading: completedLoading } = useGet(
    '/admin/parcel',
    ['getCompletedParcels'],
    completedParams,
  );
  const Rows = ({ data }: any) => (
    <Table.Tr key={data._id}>
      <Table.Td>{data?.ref ?? 'N/A'}</Table.Td>
      <Table.Td>{data?.sender ?? ''}</Table.Td>
      <Table.Td>{data?.receiver ? data?.receiver : 'N/A'}</Table.Td>
      <Table.Td>{formatToPeso(data?.shipping?.total)}</Table.Td>
      <Table.Td>{formatIsoDate(data?.created_at)}</Table.Td>
      <Table.Td>{data?.origin_hub ?? 'N/A'}</Table.Td>
      <Table.Td>{data?.destination_hub ?? 'N/A'}</Table.Td>
      <Table.Td>{data?.shipping?.type ?? 'N/A'}</Table.Td>
      <Table.Td>
        {data?.status ? (
          <Badge color={getParcelStatus(data?.status).color}>
            {getParcelStatus(data?.status).label}
          </Badge>
        ) : (
          'N/A'
        )}
      </Table.Td>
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
                showParcelDetailsModal(data._id);
              }}
            >
              View
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  );

  const activeRows = activeData?.docs?.map((val: any, index: number) => (
    <Rows data={val} key={index} />
  ));
  const completedRows = completedData?.docs?.map((val: any, index: number) => (
    <Rows data={val} key={index} />
  ));

  const tabConfig: TabConfig[] = [
    {
      label: 'Active',
      data: {
        docs: activeData?.docs || [],
        totalDocs: activeData?.totalDocs,
        pagingCounter: activeData?.pagingCounter,
        totalPages: activeData?.totalPages,
        page: activeData?.page,
      },
      loading: activeLoading,
      columns: [
        'Ref No.',
        'Sender',
        'Receiver',
        'Total',
        'Date',
        'Origin',
        'Destination',
        'Shipping Type',
        'Status',
      ],
      onSearch: (value: any) => {
        setActiveParams((prev) => ({ ...prev, search: value, page: 1 }));
      },
      onSort: (value: any) => {
        console.log('Sort:', value);
      },
      onFilter: (value: any) => {
        console.log('Filter:', value);
      },
      onExport: () => {
        console.log('Export');
      },
      emptyMessage: 'No active parcels to display.',
      setParams: setActiveParams,
      params: activeParams,
      rows: activeRows,
      scrollable: true,
      minWidth: 1200,
    },
    {
      label: 'Completed',
      data: {
        docs: completedData?.docs || [],
        totalDocs: completedData?.totalDocs,
        pagingCounter: completedData?.pagingCounter,
        totalPages: completedData?.totalPages,
        page: completedData?.page,
      },
      loading: completedLoading,
      columns: [
        'Ref No.',
        'Sender',
        'Receiver',
        'Total',
        'Date',
        'Origin',
        'Destination',
        'Shipping Type',
        'Status',
      ],
      onSearch: (value: any) => {
        setCompletedParams((prev) => ({ ...prev, search: value, page: 1 }));
      },
      onSort: (value: any) => {
        console.log('Sort:', value);
      },
      onFilter: (value: any) => {
        console.log('Filter:', value);
      },
      onExport: () => {
        console.log('Export');
      },
      emptyMessage: 'No completed parcels to display.',
      setParams: setCompletedParams,
      params: completedParams,
      rows: completedRows,
      scrollable: true,
      minWidth: 1200,
    },
  ];
  return (
    <ContentWrapper>
      <DynamicTable tabsConfig={tabConfig} />
      {viewOpened && (
        <ParcelDetailsModal
          close={() => {
            viewClose();
          }}
          opened={viewOpened}
          viewId={viewId ?? ''}
        />
      )}
    </ContentWrapper>
  );
}

export default BookingHistory;
