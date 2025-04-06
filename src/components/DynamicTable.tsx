import React, { useState, useEffect } from 'react';
import {
  Table,
  Pagination,
  Group,
  TextInput,
  Button,
  Menu,
  Text,
  NativeSelect,
  Skeleton,
  Paper,
  Stack,
  Center,
  Flex,
  ScrollArea,
  Box,
} from '@mantine/core';
import {
  IconSearch,
  IconFilter,
  IconSortAscending,
  IconFileExport,
  IconPlus,
} from '@tabler/icons-react';
import BlueButton from './BlueButton';

export interface TabConfig {
  label: string;
  data: any;
  tabIcon?: React.ComponentType<any>;
  loading: boolean;
  columns: (string | React.ReactNode)[];
  onSearch?: (value: string) => void;
  onSort?: (value: string) => void;
  onFilter?: (value: string) => void;
  onExport?: () => void;
  onAddNew?: () => void;
  emptyMessage?: string;
  setParams: React.Dispatch<React.SetStateAction<any>>;
  params: any;
  rows: any;
  createLabel?: string;
  hidePagination?: boolean;
  topElements?: React.ReactNode;
  addLabel?: string;
  scrollable?: boolean;
  minWidth?: number;
}

interface DynamicTableProps {
  tabsConfig: TabConfig[];
}

const DynamicTable: React.FC<DynamicTableProps> = ({ tabsConfig }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setCurrentPage(1);
    setSearchTerm('');
  }, [activeTab]);

  const activeTabConfig = tabsConfig[activeTab];

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.currentTarget.value;
    setSearchTerm(value);
    activeTabConfig.onSearch?.(value);
  };

  const renderTable = () => (
    <Table
      highlightOnHover
      miw={activeTabConfig.scrollable ? activeTabConfig.minWidth : undefined}
    >
      <Table.Thead>
        <Table.Tr>
          {activeTabConfig.columns.map((column, index) => (
            <Table.Th key={index}>{column}</Table.Th>
          ))}
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {!activeTabConfig.loading && activeTabConfig.rows}
      </Table.Tbody>
    </Table>
  );

  return (
    <Box style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Paper
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <Stack style={{ flex: 1, overflow: 'hidden' }}>
          {activeTabConfig.topElements && activeTabConfig.topElements}

          {tabsConfig.length > 1 && (
            <Flex gap={10}>
              {tabsConfig.map((tab, index) => (
                <BlueButton
                  key={index}
                  style={{ outline: 0 }}
                  color={activeTab === index ? 'phBlue.9' : 'gray'}
                  variant={activeTab === index ? 'filled' : 'light'}
                  onClick={() => setActiveTab(index)}
                  leftSection={tab.tabIcon && <tab.tabIcon />}
                >
                  {tab.label}
                </BlueButton>
              ))}
            </Flex>
          )}

          <Group justify="space-between">
            {activeTabConfig.onSearch && (
              <TextInput
                leftSection={<IconSearch size={16} />}
                placeholder="Search"
                value={searchTerm}
                onChange={handleSearch}
              />
            )}

            <Group>
              {activeTabConfig.onSort && (
                <Menu>
                  <Menu.Target>
                    <Button
                      variant="subtle"
                      leftSection={<IconSortAscending size={16} />}
                    >
                      Sort
                    </Button>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Item
                      onClick={() => activeTabConfig.onSort?.('alpha')}
                    >
                      A-Z
                    </Menu.Item>
                    <Menu.Item
                      onClick={() => activeTabConfig.onSort?.('alpha')}
                    >
                      Z-A
                    </Menu.Item>
                    <Menu.Item onClick={() => activeTabConfig.onSort?.('date')}>
                      Date
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              )}

              {activeTabConfig.onFilter && (
                <Menu>
                  <Menu.Target>
                    <Button
                      variant="subtle"
                      leftSection={<IconFilter size={16} />}
                    >
                      Filter
                    </Button>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Item
                      onClick={() => activeTabConfig.onFilter?.('filterValue')}
                    >
                      Filter Option 1
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              )}

              {activeTabConfig.onExport && (
                <Button
                  leftSection={<IconFileExport size={16} />}
                  onClick={activeTabConfig.onExport}
                  variant="subtle"
                >
                  Export
                </Button>
              )}

              {activeTabConfig.onAddNew && (
                <BlueButton
                  leftSection={<IconPlus />}
                  onClick={activeTabConfig.onAddNew}
                >
                  {activeTabConfig.addLabel ?? 'Create'}
                </BlueButton>
              )}
            </Group>
          </Group>

          {activeTabConfig?.data?.docs?.length === 0 &&
          !activeTabConfig.loading ? (
            <Center style={{ flex: 1 }}>
              <Text>
                {activeTabConfig.emptyMessage ?? 'No Data to Display'}
              </Text>
            </Center>
          ) : (
            <>
              <Box style={{ flex: 1, overflow: 'auto' }}>
                {activeTabConfig.scrollable ? (
                  <ScrollArea w="100%" scrollbars="x" type="always">
                    {renderTable()}
                  </ScrollArea>
                ) : (
                  <ScrollArea w="100%" style={{ height: '100%' }}>
                    {renderTable()}
                  </ScrollArea>
                )}

                {activeTabConfig.loading &&
                  Array(5)
                    .fill(0)
                    .map((_, index) => (
                      <Skeleton key={index} w="100%" h={28} mt="sm" animate />
                    ))}
              </Box>

              {!activeTabConfig?.hidePagination && (
                <Group justify="space-between" mt="md">
                  <NativeSelect
                    data={['10', '20', '50', '100']}
                    size="xs"
                    value={activeTabConfig?.params?.limit?.toString()}
                    onChange={(e) => {
                      console.log(e);
                      // props.refetch();
                    }}
                  />
                  <Group align="center">
                    <Text>
                      {activeTabConfig?.data?.pagingCounter}-
                      {activeTabConfig?.data?.totalPages ===
                      activeTabConfig?.data?.page
                        ? activeTabConfig?.data?.totalDocs
                        : activeTabConfig?.data?.page *
                          activeTabConfig?.data?.limit}
                      /{activeTabConfig?.data?.totalDocs}
                    </Text>
                    <Pagination
                      total={activeTabConfig?.data?.totalPages || 1}
                      value={currentPage}
                      defaultValue={1}
                      siblings={1}
                      onChange={setCurrentPage}
                    />
                  </Group>
                </Group>
              )}
            </>
          )}
        </Stack>
      </Paper>
    </Box>
  );
};

export default DynamicTable;