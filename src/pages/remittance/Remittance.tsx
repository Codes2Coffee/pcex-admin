import ContentWrapper from '@/components/ContentWrapper';
import DynamicTable from '@/components/DynamicTable';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { ActionIcon, Badge, Menu, Table } from '@mantine/core';
import { IconCheck, IconDotsVertical, IconX } from '@tabler/icons-react';
import { useState } from 'react';

function Remittance() {
  useDashboardSelector('remittance');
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
    return (
      <Table.Tr>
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
              <Menu.Item leftSection={<IconCheck />} color="green">
                Approve
              </Menu.Item>
              <Menu.Item leftSection={<IconX />} color="red">
                Decline
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Table.Td>
      </Table.Tr>
    );
  };

  const pendingRows = [].map((val) => <Row data={val} />);
  const submittedRows = [].map((val) => <Row data={val} />);
  const approvedRows = [].map((val) => <Row data={val} />);
  const declinedRows = [].map((val) => <Row data={val} />);
  const overRows = [].map((val) => <Row data={val} />);

  const tabConfig = [
    {
      label: 'Pending',
      data: {
        docs: [],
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
        docs: [],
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
        docs: [],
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
        docs: [],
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
        docs: [],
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
