import { ActionIcon, Flex, Menu, Table } from '@mantine/core';
import {
  IconCircleOff,
  IconDotsVertical,
  IconPencil,
  IconTrash,
  IconUsersGroup,
  IconUserShield,
} from '@tabler/icons-react';
import { useState } from 'react';
import DynamicTable from '../../../components/DynamicTable';
import useDashboardSelector from '../../../hooks/useDashboardSelector';
import { useNavigate } from 'react-router';
import { useDisclosure } from '@mantine/hooks';
import CreateRole from './CreateRole';
import ContentWrapper from '@/components/ContentWrapper';

function Users() {
  useDashboardSelector('users');
  const navigate = useNavigate();
  const [opened, { open, close }] = useDisclosure(false);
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
  const roleRows = []?.map((_, index) => (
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
              onClick={() => {
                navigate('edit');
              }}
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

  const userRows = []?.map((_, index) => (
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
      tabIcon: IconUsersGroup,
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
        navigate('create');
      },
      emptyMessage: 'No Users Data to display.',
      setParams: setUserParams,
      params: userParams,
      rows: userRows,
    },
    {
      label: 'Roles',
      tabIcon: IconUserShield,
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
      onAddNew: open,
      emptyMessage: 'No Roles Data to display.',
      setParams: setRoleParams,
      params: roleParams,
      rows: roleRows,
    },
  ];
  return (
    <>
      <ContentWrapper>
        <DynamicTable tabsConfig={tabConfig} />
      </ContentWrapper>
      <CreateRole close={close} opened={opened} />
    </>
  );
}

export default Users;
