import ContentWrapper from '@/components/ContentWrapper';
import DynamicTable from '@/components/DynamicTable';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import {
  formatToPeso,
  maskAccountNumber,
  truncateString,
} from '@/utils/formatters';
import { ActionIcon, Badge, Menu, Table, Text } from '@mantine/core';
import {
  IconCreditCardPay,
  IconDotsVertical,
  IconEye,
} from '@tabler/icons-react';
import { useState } from 'react';

const dummyPayoutData = [
  {
    id: 'PYT-2023-001',
    date: '2023-06-15',
    hub: 'Manila Main Hub',
    totalAmount: 45280.75,
    deductions: 2280.5,
    status: 'Generated',
    recipient: 'Juan Dela Cruz',
    type: 'Bank',
    bank: 'UB',
    account: '1234567890',
    actions: ['view', 'disburse'],
    pendingSince: '2 days',
  },
  {
    id: 'PYT-2023-002',
    date: '2023-06-14',
    hub: 'Cebu South Hub',
    totalAmount: 38750.0,
    deductions: 1950.25,
    status: 'Disbursed',
    recipient: 'Maria Santos',
    type: 'Ewallet',
    bank: 'MAYA',
    account: '09171234567',
    disbursedDate: '2023-06-14',
    reference: 'PYTREF-789456',
    actions: ['view', 'receipt'],
  },
  {
    id: 'PYT-2023-003',
    date: '2023-06-13',
    hub: 'Davao East Hub',
    totalAmount: 52340.5,
    deductions: 2630.0,
    status: 'Generated',
    recipient: 'Pedro Bautista',
    type: 'Bank',
    bank: 'UB',
    account: '9876543210',
    actions: ['view', 'disburse'],
    pendingSince: '1 day',
  },
  {
    id: 'PYT-2023-004',
    date: '2023-06-12',
    hub: 'Baguio North Hub',
    totalAmount: 28650.25,
    deductions: 1430.75,
    status: 'Disbursed',
    recipient: 'Ana Reyes',
    type: 'Ewallet',
    bank: 'BDO',
    account: '78236482734',
    disbursedDate: '2023-06-12',
    reference: 'PYTREF-123456',
    actions: ['view', 'receipt'],
  },
  {
    id: 'PYT-2023-005',
    date: '2023-06-11',
    hub: 'Iloilo West Hub',
    totalAmount: 41900.0,
    deductions: 2100.0,
    status: 'Generated',
    recipient: 'Luis Mendoza',
    type: 'Bank',
    bank: 'UB',
    account: 'MBTC 4561237890',
    actions: ['view', 'disburse'],
    pendingSince: '3 days',
  },
  {
    id: 'PYT-2023-006',
    date: '2023-06-10',
    hub: 'Cagayan North Hub',
    totalAmount: 35200.75,
    deductions: 1760.5,
    status: 'Disbursed',
    recipient: 'Elena Torres',
    type: 'Ewallet',
    bank: 'MAYA',
    account: '09187654321',
    disbursedDate: '2023-06-10',
    reference: 'PYTREF-654321',
    actions: ['view', 'receipt'],
  },
  {
    id: 'PYT-2023-007',
    date: '2023-06-09',
    hub: 'Bacolod South Hub',
    totalAmount: 48100.5,
    deductions: 2410.25,
    status: 'Generated',
    recipient: 'Carlos Gomez',
    type: 'Bank',
    bank: 'UB',
    account: 'UB 7891234560',
    actions: ['view', 'disburse'],
    pendingSince: '4 days',
  },
  {
    id: 'PYT-2023-008',
    date: '2023-06-08',
    hub: 'Zamboanga West Hub',
    totalAmount: 31800.0,
    deductions: 1590.0,
    status: 'Disbursed',
    recipient: 'Sofia Ramirez',
    type: 'Ewallet',
    bank: 'BDO',
    account: '78236482734',
    disbursedDate: '2023-06-08',
    reference: 'PYTREF-321654',
    actions: ['view', 'receipt'],
  },
  {
    id: 'PYT-2023-009',
    date: '2023-06-07',
    hub: 'Palawan Island Hub',
    totalAmount: 39750.25,
    deductions: 1980.75,
    status: 'Generated',
    recipient: 'Miguel Lopez',
    type: 'Bank',
    bank: 'Unionbank of the Philippines (UB)',
    account: '6549873210',
    actions: ['view', 'disburse'],
    pendingSince: '5 days',
  },
  {
    id: 'PYT-2023-010',
    date: '2023-06-06',
    hub: 'Laoag North Hub',
    totalAmount: 42300.5,
    deductions: 2110.5,
    status: 'Disbursed',
    recipient: 'Isabel Garcia',
    type: 'Ewallet',
    bank: 'MAYA',
    account: '09171234567',
    disbursedDate: '2023-06-06',
    reference: 'PYTREF-987123',
    actions: ['view', 'receipt'],
  },
];

function Payout() {
  useDashboardSelector('payout');
  const [params, setParams] = useState({
    search: '',
    limit: '',
    page: '',
  });
  const [generatedParams, setGeneratedParams] = useState({
    search: '',
    limit: '',
    page: '',
  });
  const [disbursedParams, setDisbursedParams] = useState({
    search: '',
    limit: '',
    page: '',
  });

  const Row = ({ data }: any) => {
    console.log(data);
    const statusColors: any = {
      Generated: 'blue',
      Disbursed: 'green',
    };
    return (
      <Table.Tr>
        <Table.Td>{data.date}</Table.Td>
        <Table.Td>
          <Text fw={500}>{data.hub}</Text>
          {data.status === 'Generated' && (
            <Text size="sm" c="dimmed">
              Pending {data.pendingSince}
            </Text>
          )}
        </Table.Td>
        <Table.Td>
          <Text fw={600}>{formatToPeso(data.totalAmount)}</Text>
          <Text size="sm" c="dimmed">
            {data.type} • {truncateString(data.bank, 10)}{' '}
            {maskAccountNumber(data.account)}
          </Text>
        </Table.Td>
        <Table.Td>
          <Text c="red">-{formatToPeso(data.deductions)}</Text>
        </Table.Td>
        <Table.Td>
          <Badge color={statusColors[data.status]}>{data.status}</Badge>
          {data.disbursedDate && (
            <Text size="xs" c="dimmed" mt={4}>
              Completed: {data.disbursedDate}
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
              {data.status === 'Generated' && (
                <Menu.Item
                  leftSection={<IconCreditCardPay size={14} />}
                  color="green"
                >
                  Disburse
                </Menu.Item>
              )}
            </Menu.Dropdown>
          </Menu>
        </Table.Td>
      </Table.Tr>
    );
  };

  const rows = dummyPayoutData.map((val) => <Row key={val.id} data={val} />);
  const generatedRows = dummyPayoutData
    .filter((d) => d.status === 'Generated')
    .map((val) => <Row key={val.id} data={val} />);

  const disbursedRows = dummyPayoutData
    .filter((d) => d.status === 'Disbursed')
    .map((val) => <Row key={val.id} data={val} />);

  const tabConfig = [
    {
      label: 'All',
      data: {
        docs: dummyPayoutData,
        totalDocs: 0,
        pagingCounter: 1,
        totalPages: 1,
        page: 1,
      },
      loading: false,
      columns: [
        'Date',
        'Hub',
        'Total Amount',
        'Deductions',
        'Status',
        'Action',
      ],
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
      emptyMessage: 'No Payouts.',
      setParams: setParams,
      params: params,
      rows: rows,
    },
    {
      label: 'Generated',
      data: {
        docs: dummyPayoutData,
        totalDocs: 0,
        pagingCounter: 1,
        totalPages: 1,
        page: 1,
      },
      loading: false,
      columns: [
        'Date',
        'Hub',
        'Total Amount',
        'Deductions',
        'Status',
        'Action',
      ],
      onSearch: (value: any) => {
        setGeneratedParams((prev) => ({ ...prev, search: value }));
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
      emptyMessage: 'No Generated Payouts.',
      setParams: setGeneratedParams,
      params: generatedParams,
      rows: generatedRows,
    },
    {
      label: 'Disbursed',
      data: {
        docs: dummyPayoutData,
        totalDocs: 0,
        pagingCounter: 1,
        totalPages: 1,
        page: 1,
      },
      loading: false,
      columns: [
        'Date',
        'Hub',
        'Total Amount',
        'Deductions',
        'Status',
        'Action',
      ],
      onSearch: (value: any) => {
        setDisbursedParams((prev) => ({ ...prev, search: value }));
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
      emptyMessage: 'No Disbursed Payouts.',
      setParams: setDisbursedParams,
      params: disbursedParams,
      rows: disbursedRows,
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

export default Payout;
