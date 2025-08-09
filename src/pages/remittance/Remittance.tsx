import Can from '@/components/Can';
import ContentWrapper from '@/components/ContentWrapper';
import DynamicTable, { TabConfig } from '@/components/DynamicTable';
import RemitDetailsModal from '@/components/remittance/RemitDetailsModal';
import { PermissionAdminModules } from '@/constants/permissions';
import { useGet } from '@/hooks/react-query/react-query';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { getRemittanceStatusInfo } from '@/utils';
import { formatIsoDateOnly, formatToPeso } from '@/utils/formatters';
import { ActionIcon, Badge, Menu, Table, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconDotsVertical, IconEye } from '@tabler/icons-react';
import { useState } from 'react';

function Remittance() {
  useDashboardSelector('remittance');
  // states
  const [params, setParams] = useState({
    search: '',
    limit: '',
    page: '',
  });
  // const [pendingParams, setPendingParams] = useState({
  //   search: '',
  //   limit: '',
  //   page: '',
  //   'filter.status': '$eq:1',
  // });
  // const [submittedParams, setSubmittedParams] = useState({
  //   search: '',
  //   limit: '',
  //   page: '',
  //   'filter.status': '$eq:2',
  // });
  // const [approvedParams, setApprovedParams] = useState({
  //   search: '',
  //   limit: '',
  //   page: '',
  //   'filter.status': '$eq:3',
  // });
  // const [declinedParams, setDeclinedParams] = useState({
  //   search: '',
  //   limit: '',
  //   page: '',
  //   'filter.status': '$eq:4',
  // });
  // const [overParams, setOverParams] = useState({
  //   search: '',
  //   limit: '',
  //   page: '',
  //   'filter.status': '$eq:5',
  // });
  const [viewId, setViewId] = useState('');
  const [viewDate, setViewDate] = useState('');
  //
  const [opened, { open, close }] = useDisclosure();
  // queries
  const { data, isLoading, isRefetching, refetch } = useGet(
    `/admin/remittance`,
    ['getHubRemittance'],
    params,
  );
  // const {
  //   data: pendingData,
  //   isLoading: pendingLoading,
  //   isRefetching: pendingRefetching,
  // } = useGet(`/admin/remittance`, ['getPendingHubRemittance'], pendingParams);
  // const {
  //   data: submittedData,
  //   isLoading: submittedLoading,
  //   isRefetching: submittedRefetching,
  // } = useGet(
  //   `/admin/remittance`,
  //   ['getSubmittedHubRemittance'],
  //   submittedParams,
  // );
  // const {
  //   data: approvedData,
  //   isLoading: approvedLoading,
  //   isRefetching: approvedRefetching,
  // } = useGet(`/admin/remittance`, ['getApprovedHubRemittance'], approvedParams);
  // const {
  //   data: declineData,
  //   isLoading: declineLoading,
  //   isRefetching: declineRefetching,
  // } = useGet(`/admin/remittance`, ['getDeclinedHubRemittance'], declinedParams);
  // const {
  //   data: overData,
  //   isLoading: overLoading,
  //   isRefetching: overRefetching,
  // } = useGet(`/admin/remittance`, ['getOverdueHubRemittance'], overParams);

  const Row = ({ data }: any) => {
    return (
      <Table.Tr>
        <Table.Td>{data?.hub ?? ''}</Table.Td>
        <Table.Td>{formatIsoDateOnly(data?.created_at)}</Table.Td>
        <Table.Td>{formatToPeso(data?.total_profit)}</Table.Td>
        <Table.Td>
          <Badge color={getRemittanceStatusInfo(data?.status).color}>
            {getRemittanceStatusInfo(data.status).label}
          </Badge>
          {data.declineReason && (
            <Text size="xs" c="dimmed" mt={4} truncate>
              {data.declineReason}
            </Text>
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
              <Can I={PermissionAdminModules.remittance.DETAILS}>
                <Menu.Item
                  leftSection={<IconEye size={14} />}
                  onClick={() => {
                    setViewId(data?._id);
                    setViewDate(formatIsoDateOnly(data?.created_at));
                    open();
                  }}
                >
                  View Details
                </Menu.Item>
              </Can>
              {/* {data.status === '1' && (
                <Menu.Item leftSection={<IconSend size={14} />} color="blue">
                  Send for Approval
                </Menu.Item>
              )} */}
            </Menu.Dropdown>
          </Menu>
        </Table.Td>
      </Table.Tr>
    );
  };

  const handleColumnSort = (key: string, direction: 'asc' | 'desc') => {
    console.log(`Sorting by ${key} in ${direction} order`);
  };

  const rows = data?.docs?.map((val: any) => <Row key={val._id} data={val} />);
  // const pendingRows = pendingData?.docs?.map((val: any) => (
  //   <Row key={val._id} data={val} />
  // ));
  // const submittedRows = submittedData?.docs?.map((val: any) => (
  //   <Row key={val._id} data={val} />
  // ));
  // const approvedRows = approvedData?.docs?.map((val: any) => (
  //   <Row key={val._id} data={val} />
  // ));
  // const declinedRows = declineData?.docs?.map((val: any) => (
  //   <Row key={val._id} data={val} />
  // ));
  // const overRows = overData?.docs?.map((val: any) => (
  //   <Row key={val._id} data={val} />
  // ));

  const columnsData = [
    {
      label: 'Hub',
      key: 'hub',
      sortable: true,
      onSort: handleColumnSort,
    },
    {
      label: 'Date',
      key: 'date',
      sortable: true,
      onSort: handleColumnSort,
    },
    {
      label: 'Total Profit',
      key: 'totalProfit',
      sortable: true,
      onSort: handleColumnSort,
    },
    {
      label: 'Status',
      key: 'status',
      sortable: true,
      onSort: handleColumnSort,
    },
    'Action',
  ];

  const tabConfig: TabConfig[] = [
    {
      label: 'All',
      data: {
        docs: data?.docs || [],
        totalDocs: data?.totalDocs,
        pagingCounter: data?.pagingCounter,
        totalPages: data?.totalPages,
        page: data?.page,
      },
      loading: isLoading || isRefetching,
      columns: columnsData,
      onSearch: (value: any) => {
        setParams((prev) => ({ ...prev, search: value }));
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
      emptyMessage: 'No Remittances.',
      setParams: setParams,
      params: params,
      rows: rows,
      scrollable: true,
    },
    // {
    //   label: 'Pending',
    //   data: {
    //     docs: pendingData?.docs || [],
    //     totalDocs: pendingData?.totalDocs,
    //     pagingCounter: pendingData?.pagingCounter,
    //     totalPages: pendingData?.totalPages,
    //     page: pendingData?.page,
    //   },
    //   loading: pendingLoading || pendingRefetching,
    //   columns: columnsData,
    //   onSearch: (value: any) => {
    //     setPendingParams((prev) => ({ ...prev, search: value }));
    //   },
    //   onSort: (value: any) => {
    //     console.log('Sort:', value);
    //   },
    //   onFilter: (value: any) => {
    //     console.log('Filter:', value);
    //   },
    //   onExport: () => {
    //     console.log('Export');
    //   },
    //   emptyMessage: 'No Pending Remittances.',
    //   setParams: setPendingParams,
    //   params: pendingParams,
    //   rows: pendingRows,
    // },
    // {
    //   label: 'Submitted',
    //   data: {
    //     docs: submittedData?.docs || [],
    //     totalDocs: submittedData?.totalDocs,
    //     pagingCounter: submittedData?.pagingCounter,
    //     totalPages: submittedData?.totalPages,
    //     page: submittedData?.page,
    //   },
    //   loading: submittedLoading || submittedRefetching,
    //   columns: columnsData,
    //   onSearch: (value: any) => {
    //     setSubmittedParams((prev) => ({ ...prev, search: value }));
    //   },
    //   onSort: (value: any) => {
    //     console.log('Sort:', value);
    //   },
    //   onFilter: (value: any) => {
    //     console.log('Filter:', value);
    //   },
    //   onExport: () => {
    //     console.log('Export');
    //   },
    //   emptyMessage: 'No Submitted Remittances.',
    //   setParams: setSubmittedParams,
    //   params: submittedParams,
    //   rows: submittedRows,
    // },
    // {
    //   label: 'Approved',
    //   data: {
    //     docs: approvedData?.docs || [],
    //     totalDocs: approvedData?.totalDocs,
    //     pagingCounter: approvedData?.pagingCounter,
    //     totalPages: approvedData?.totalPages,
    //     page: approvedData?.page,
    //   },
    //   loading: approvedLoading || approvedRefetching,
    //   columns: columnsData,
    //   onSearch: (value: any) => {
    //     setApprovedParams((prev) => ({ ...prev, search: value }));
    //   },
    //   onSort: (value: any) => {
    //     console.log('Sort:', value);
    //   },
    //   onFilter: (value: any) => {
    //     console.log('Filter:', value);
    //   },
    //   onExport: () => {
    //     console.log('Export');
    //   },
    //   emptyMessage: 'No Approved Remittances.',
    //   setParams: setApprovedParams,
    //   params: approvedParams,
    //   rows: approvedRows,
    // },
    // {
    //   label: 'Declined',
    //   data: {
    //     docs: declineData?.docs || [],
    //     totalDocs: declineData?.totalDocs,
    //     pagingCounter: declineData?.pagingCounter,
    //     totalPages: declineData?.totalPages,
    //     page: declineData?.page,
    //   },
    //   loading: declineLoading || declineRefetching,
    //   columns: columnsData,
    //   onSearch: (value: any) => {
    //     setDeclinedParams((prev) => ({ ...prev, search: value }));
    //   },
    //   onSort: (value: any) => {
    //     console.log('Sort:', value);
    //   },
    //   onFilter: (value: any) => {
    //     console.log('Filter:', value);
    //   },
    //   onExport: () => {
    //     console.log('Export');
    //   },
    //   emptyMessage: 'No Declined Remittances.',
    //   setParams: setDeclinedParams,
    //   params: declinedParams,
    //   rows: declinedRows,
    // },
    // {
    //   label: 'Overdue',
    //   data: {
    //     docs: overData?.docs || [],
    //     totalDocs: overData?.totalDocs,
    //     pagingCounter: overData?.pagingCounter,
    //     totalPages: overData?.totalPages,
    //     page: overData?.page,
    //   },
    //   loading: overLoading || overRefetching,
    //   columns: columnsData,
    //   onSearch: (value: any) => {
    //     setOverParams((prev) => ({ ...prev, search: value }));
    //   },
    //   onSort: (value: any) => {
    //     console.log('Sort:', value);
    //   },
    //   onFilter: (value: any) => {
    //     console.log('Filter:', value);
    //   },
    //   onExport: () => {
    //     console.log('Export');
    //   },
    //   emptyMessage: 'No Overdue Remittances.',
    //   setParams: setOverParams,
    //   params: overParams,
    //   rows: overRows,
    // },
  ];
  return (
    <>
      <ContentWrapper>
        <DynamicTable tabsConfig={tabConfig} tabType="segmented" />
      </ContentWrapper>
      {opened && (
        <RemitDetailsModal
          close={close}
          id={viewId}
          opened={opened}
          date={viewDate}
          refetch={refetch}
        />
      )}
    </>
  );
}

export default Remittance;
