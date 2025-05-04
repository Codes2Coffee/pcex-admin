import ContentWrapper from '@/components/ContentWrapper';
import DynamicTable from '@/components/DynamicTable';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { formatToPeso } from '@/utils/formatters';
import { ActionIcon, Badge, Menu, Table, Text } from '@mantine/core';
import {
  IconCheck,
  IconDotsVertical,
  IconEye,
  IconX,
} from '@tabler/icons-react';
import { useState } from 'react';

const dummyData = [
  {
    id: 'REM-001',
    date: '2023-05-15',
    totalProfit: 12500.75,
    status: 'Pending',
    hub: 'Manila Main Hub',
    overdue: false,
    actions: ['view', 'approve'],
  },
  {
    id: 'REM-002',
    date: '2023-05-16',
    totalProfit: 8700.5,
    status: 'Submitted',
    hub: 'Cebu South Hub',
    overdue: false,
    actions: ['view'],
  },
  {
    id: 'REM-003',
    date: '2023-05-10',
    totalProfit: 15320.0,
    status: 'Approved',
    hub: 'Davao East Hub',
    overdue: false,
    actions: ['view', 'print'],
  },
  {
    id: 'REM-004',
    date: '2023-05-05',
    totalProfit: 6200.25,
    status: 'Declined',
    hub: 'Baguio North Hub',
    overdue: true,
    declineReason: 'Incomplete documentation',
    actions: ['view', 'resubmit'],
  },
  {
    id: 'REM-005',
    date: '2023-05-18',
    totalProfit: 9800.0,
    status: 'Pending',
    hub: 'Bicol Hub',
    overdue: false,
    actions: ['view', 'approve'],
  },
  {
    id: 'REM-006',
    date: '2023-04-28',
    totalProfit: 11500.0,
    status: 'Overdue',
    hub: 'Cagayan North Hub',
    overdue: true,
    actions: ['view', 'remind'],
  },
  {
    id: 'REM-007',
    date: '2023-05-17',
    totalProfit: 7400.5,
    status: 'Submitted',
    hub: 'Bacolod South Hub',
    overdue: false,
    actions: ['view'],
  },
  {
    id: 'REM-008',
    date: '2023-05-12',
    totalProfit: 18200.75,
    status: 'Approved',
    hub: 'Zamboanga West Hub',
    overdue: false,
    actions: ['view', 'print'],
  },
  {
    id: 'REM-009',
    date: '2023-05-03',
    totalProfit: 5300.0,
    status: 'Declined',
    hub: 'Palawan Island Hub',
    overdue: true,
    declineReason: 'Incorrect amount',
    actions: ['view', 'resubmit'],
  },
  {
    id: 'REM-010',
    date: '2023-04-30',
    totalProfit: 12700.25,
    status: 'Overdue',
    hub: 'Laoag North Hub',
    overdue: true,
    actions: ['view', 'remind'],
  },
];

function Remittance() {
  useDashboardSelector('remittance');
  const [params, setParams] = useState({
    search: '',
    limit: '',
    page: '',
  });
  const [pendingParams, setPendingParams] = useState({
    search: '',
    limit: '',
    page: '',
  });
  const [submittedParams, setSubmittedParams] = useState({
    search: '',
    limit: '',
    page: '',
  });
  const [approvedParams, setApprovedParams] = useState({
    search: '',
    limit: '',
    page: '',
  });
  const [declinedParams, setDeclinedParams] = useState({
    search: '',
    limit: '',
    page: '',
  });
  const [overParams, setOverParams] = useState({
    search: '',
    limit: '',
    page: '',
  });

  const Row = ({ data }: any) => {
    console.log(data);
    const statusColors: any = {
      Pending: 'yellow',
      Submitted: 'blue',
      Approved: 'green',
      Declined: 'red',
      Overdue: 'orange',
    };
    return (
      <Table.Tr>
        <Table.Td>{data.date}</Table.Td>
        <Table.Td>{data.hub}</Table.Td>
        <Table.Td>{formatToPeso(data.totalProfit)}</Table.Td>
        <Table.Td>
          <Badge color={statusColors[data.status]}>{data.status}</Badge>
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
              <Menu.Item leftSection={<IconEye size={14} />}>
                View Details
              </Menu.Item>
              {data.status === 'Submitted' && (
                <>
                  {' '}
                  <Menu.Item
                    leftSection={<IconCheck size={14} />}
                    color="green"
                  >
                    Approve
                  </Menu.Item>
                  <Menu.Item leftSection={<IconX size={14} />} color="red">
                    Decline
                  </Menu.Item>
                </>
              )}
            </Menu.Dropdown>
          </Menu>
        </Table.Td>
      </Table.Tr>
    );
  };

  const rows = dummyData.map((val) => <Row key={val.id} data={val} />);
  const pendingRows = dummyData
    .filter((d) => d.status === 'Pending')
    .map((val) => <Row key={val.id} data={val} />);
  const submittedRows = dummyData
    .filter((d) => d.status === 'Submitted')
    .map((val) => <Row key={val.id} data={val} />);
  const approvedRows = dummyData
    .filter((d) => d.status === 'Approved')
    .map((val) => <Row key={val.id} data={val} />);
  const declinedRows = dummyData
    .filter((d) => d.status === 'Declined')
    .map((val) => <Row key={val.id} data={val} />);
  const overRows = dummyData
    .filter((d) => d.status === 'Overdue')
    .map((val) => <Row key={val.id} data={val} />);

  const tabConfig = [
    {
      label: 'All',
      data: {
        docs: dummyData,
        totalDocs: 0,
        pagingCounter: 1,
        totalPages: 1,
        page: 1,
      },
      loading: false,
      columns: ['Date', 'Hub', 'Total Profit', 'Status', 'Action'],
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
    },
    {
      label: 'Pending',
      data: {
        docs: dummyData,
        totalDocs: 0,
        pagingCounter: 1,
        totalPages: 1,
        page: 1,
      },
      loading: false,
      columns: ['Date', 'Hub', 'Total Profit', 'Status', 'Action'],
      onSearch: (value: any) => {
        setPendingParams((prev) => ({ ...prev, search: value }));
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
      emptyMessage: 'No Pending Remittances.',
      setParams: setPendingParams,
      params: pendingParams,
      rows: pendingRows,
    },
    {
      label: 'Submitted',
      data: {
        docs: dummyData,
        totalDocs: 0,
        pagingCounter: 1,
        totalPages: 1,
        page: 1,
      },
      loading: false,
      columns: ['Date', 'Hub', 'Total Profit', 'Status', 'Action'],
      onSearch: (value: any) => {
        setSubmittedParams((prev) => ({ ...prev, search: value }));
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
      emptyMessage: 'No Submitted Remittances.',
      setParams: setSubmittedParams,
      params: submittedParams,
      rows: submittedRows,
    },
    {
      label: 'Approved',
      data: {
        docs: dummyData,
        totalDocs: 0,
        pagingCounter: 1,
        totalPages: 1,
        page: 1,
      },
      loading: false,
      columns: ['Date', 'Hub', 'Total Profit', 'Status', 'Action'],
      onSearch: (value: any) => {
        setApprovedParams((prev) => ({ ...prev, search: value }));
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
      emptyMessage: 'No Approved Remittances.',
      setParams: setApprovedParams,
      params: approvedParams,
      rows: approvedRows,
    },
    {
      label: 'Declined',
      data: {
        docs: dummyData,
        totalDocs: 0,
        pagingCounter: 1,
        totalPages: 1,
        page: 1,
      },
      loading: false,
      columns: ['Date', 'Hub', 'Total Profit', 'Status', 'Action'],
      onSearch: (value: any) => {
        setDeclinedParams((prev) => ({ ...prev, search: value }));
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
      emptyMessage: 'No Declined Remittances.',
      setParams: setDeclinedParams,
      params: declinedParams,
      rows: declinedRows,
    },
    {
      label: 'Overdue',
      data: {
        docs: dummyData,
        totalDocs: 0,
        pagingCounter: 1,
        totalPages: 1,
        page: 1,
      },
      loading: false,
      columns: ['Date', 'Hub', 'Total Profit', 'Status', 'Action'],
      onSearch: (value: any) => {
        setOverParams((prev) => ({ ...prev, search: value }));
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
      emptyMessage: 'No Overdue Remittances.',
      setParams: setOverParams,
      params: overParams,
      rows: overRows,
    },
  ];
  return (
    <>
      <ContentWrapper>
        <DynamicTable tabsConfig={tabConfig} tabType="segmented" />
      </ContentWrapper>
    </>
  );
}

export default Remittance;
