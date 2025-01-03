import { ActionIcon, Menu, Table } from '@mantine/core';
import DynamicTable from '../../../components/DynamicTable';
import {
  IconCircleOff,
  IconDotsVertical,
  IconPencil,
  IconTrash,
} from '@tabler/icons-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import ContentWrapper from '../../../components/ContentWrapper';

function Distributors() {
  const navigate = useNavigate();
  const [params, setParams] = useState({
    search: '',
    limit: '',
    page: '',
  });
  //
  const rows = []?.map((_, index) => (
    <Table.Tr key={index}>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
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
              leftSection={<IconPencil size={14} />}
              onClick={() => {
                navigate('edit');
              }}
            >
              Edit
            </Menu.Item>
            <Menu.Label>Danger zone</Menu.Label>
            <Menu.Item
              color={'orange'}
              leftSection={
                // user.canLogin ? (
                <IconCircleOff size={14} />
                // ) : (
                //   <IconCheck size={14} />
                // )
              }
            >
              {'Disable'}
            </Menu.Item>
            <Menu.Item
              color="red"
              leftSection={<IconTrash size={14} />}
              onClick={() => {}}
            >
              Delete
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  ));

  const tabConfig = [
    {
      label: 'Distributors',
      data: {
        docs: [],
        totalDocs: 0,
        pagingCounter: 0,
        totalPages: 1,
        page: 1,
      },
      loading: false,
      columns: [
        'Name',
        'Region',
        'Status',
        'Last Log in',
        'Account Type',
        'Action',
      ],
      onSearch: (value: any) => {
        console.log('Search:', value);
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
      onAddNew: () => {
        navigate('create');
      },
      emptyMessage: 'No Data to display.',
      setParams: setParams,
      params: params,
      rows: rows,
    },
  ];
  return (
    <ContentWrapper>
      <DynamicTable tabsConfig={tabConfig} />
    </ContentWrapper>
  );
}

export default Distributors;
