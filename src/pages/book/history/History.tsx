import ContentWrapper from '@/components/ContentWrapper';
import DynamicTable from '@/components/DynamicTable';
import { useGet } from '@/hooks/react-query/react-query';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { getParcelStatus } from '@/utils';
import { formatIsoDate, formatToPeso } from '@/utils/formatters';
import { Badge, Table } from '@mantine/core';
import { useState } from 'react';
// import { useNavigate } from 'react-router';

function BookingHistory() {
  useDashboardSelector('history');
  // const navigate = useNavigate();
  const [activeParams, setActiveParams] = useState({
    search: '',
    limit: '',
    page: '',
    'filter.status': '$gt:3',
  });
  const [completedParams, setCompletedParams] = useState({
    search: '',
    limit: '',
    page: '',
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
    </Table.Tr>
  );

  const activeRows = activeData?.docs?.map((val: any, index: number) => (
    <Rows data={val} key={index} />
  ));
  const completedRows = completedData?.docs?.map((val: any, index: number) => (
    <Rows data={val} key={index} />
  ));

  const tabConfig = [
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
        setActiveParams((prev) => ({ ...prev, search: value }));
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
        setCompletedParams((prev) => ({ ...prev, search: value }));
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
    },
  ];
  return (
    <ContentWrapper>
      <DynamicTable tabsConfig={tabConfig} />
    </ContentWrapper>
  );
}

export default BookingHistory;
