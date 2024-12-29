import { ActionIcon, Flex, Menu, Paper, Table } from '@mantine/core';
import {
  IconCircleOff,
  IconDotsVertical,
  IconPencil,
  IconTrash,
} from '@tabler/icons-react';
import { useState } from 'react';
import DynamicTable from '../../../components/DynamicTable';
import useDashboardSelector from '../../../hooks/useDashboardSelector';

function Users() {
  useDashboardSelector('users');
  const [userParams, setUserParams] = useState({
    search: '',
    limit: '',
    page: '',
  });
  const [roleParams, setRoleParams] = useState({
    search: '',
    limit: '',
    page: '',
  });
  //
  const roleRows = []?.map((val, index) => (
    <Table.Tr key={index}>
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
              onClick={() => {}}
            >
              Edit
            </Menu.Item>
            <Menu.Label>Danger zone</Menu.Label>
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

  const userRows = []?.map((user, index) => (
    <Table.Tr key={index}>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td>
        <Flex align={'center'} gap={10}></Flex>
      </Table.Td>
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
              onClick={() => {}}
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
  //
  const tabConfig = [
    {
      label: 'Users',
      data: {
        docs: [],
        totalDocs: 0,
        pagingCounter: 0,
        totalPages: 1,
        page: 1,
      },
      loading: false,
      columns: [
        'Username',
        'Fullname',
        'Role',
        'Status',
        'Date Created',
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
        console.log('add');
      },
      emptyMessage: 'No Data to display.',
      setParams: setUserParams,
      params: userParams,
      rows: userRows,
    },
    {
      label: 'Roles',
      data: {
        docs: [],
        totalDocs: 0,
        pagingCounter: 0,
        totalPages: 1,
        page: 1,
      },
      loading: false,
      columns: ['Role Name', 'Date Created', 'Action'],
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
      onAddNew: () => {},
      emptyMessage: 'No Data to display.',
      setParams: setRoleParams,
      params: roleParams,
      rows: roleRows,
    },
  ];
  return (
    <Paper px={20} py={40}>
      <DynamicTable tabsConfig={tabConfig} />
    </Paper>
  );
}

export default Users;
