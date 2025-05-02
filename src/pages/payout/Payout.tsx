import ContentWrapper from '@/components/ContentWrapper';
import DynamicTable from '@/components/DynamicTable';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { ActionIcon, Badge, Menu, Table } from '@mantine/core';
import { IconDotsVertical } from '@tabler/icons-react';
import { useState } from 'react';

function Payout() {
  useDashboardSelector('payout');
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
    return (
      <Table.Tr>
        <Table.Td></Table.Td>
        <Table.Td></Table.Td>
        <Table.Td></Table.Td>
        <Table.Td></Table.Td>
        <Table.Td>
          <Badge>Status</Badge>
        </Table.Td>
        <Table.Td>
          <Menu>
            <Menu.Target>
              <ActionIcon variant="subtle">
                <IconDotsVertical />
              </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Item>View Details</Menu.Item>
              <Menu.Item>Disburse</Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Table.Td>
      </Table.Tr>
    );
  };

  const generatedRows = [].map((val) => <Row data={val} />);
  const disbursedRows = [].map((val) => <Row data={val} />);

  const tabConfig = [
    {
      label: 'Generated',
      data: {
        docs: [],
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
        docs: [],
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
