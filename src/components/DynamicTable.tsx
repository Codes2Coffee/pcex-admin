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
  // useMantineColorScheme,
  Skeleton,
  Paper,
  Stack,
  Center,
  Flex,
  ScrollArea,
} from '@mantine/core';
import {
  IconSearch,
  IconFilter,
  IconSortAscending,
  IconFileExport,
  IconPlus,
  Icon,
  IconProps,
} from '@tabler/icons-react';
import BlueButton from './BlueButton';

export interface TabConfig {
  label: string;
  data: any;
  tabIcon?: React.ForwardRefExoticComponent<
    IconProps & React.RefAttributes<Icon>
  >;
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
    if (activeTabConfig.onSearch) {
      activeTabConfig.onSearch(value);
    }
  };

  const renderTable = () => (
    <Table
      highlightOnHover
      mt={50}
      miw={
        activeTabConfig.scrollable && activeTabConfig.minWidth
          ? activeTabConfig.minWidth
          : undefined
      } // Apply minWidth only if scrollable is true and minWidth is provided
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
    <Paper>
      <Stack>
        {activeTabConfig.topElements && activeTabConfig.topElements}
        {tabsConfig.length > 1 && (
          <Flex gap={10}>
            {tabsConfig.map((tab, index) => (
              <BlueButton
                style={{ outline: 0 }}
                color={activeTab === index ? 'phBlue.9' : 'gray'}
                variant={activeTab === index ? 'filled' : 'light'}
                key={index}
                onClick={() => setActiveTab(index)}
                leftSection={tab.tabIcon ? <tab.tabIcon /> : null}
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
                  {/* Add your sort options here */}
                  <Menu.Item
                    onClick={() =>
                      activeTabConfig.onSort && activeTabConfig.onSort('alpha')
                    }
                  >
                    A-Z
                  </Menu.Item>
                  <Menu.Item
                    onClick={() =>
                      activeTabConfig.onSort && activeTabConfig.onSort('alpha')
                    }
                  >
                    Z-A
                  </Menu.Item>
                  <Menu.Item
                    onClick={() =>
                      activeTabConfig.onSort && activeTabConfig.onSort('alpha')
                    }
                  >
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
                  {/* Add your filter options here */}
                  <Menu.Item
                    onClick={() =>
                      activeTabConfig.onFilter &&
                      activeTabConfig.onFilter('filterValue')
                    }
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
      </Stack>
      {activeTabConfig?.data?.docs?.length === 0 && !activeTabConfig.loading ? (
        // <EmptyState
        //   mt={40}
        //   message={
        //     activeTabConfig.emptyMessage
        //       ? activeTabConfig.emptyMessage
        //       : "Get started by adding some for you to get any data here"
        //   }
        //   onAddNew={activeTabConfig.onAddNew}
        // />
        <Center mt={60}>
          <Text>{activeTabConfig.emptyMessage ?? 'No Data to Display'}</Text>
        </Center>
      ) : (
        <>
          {activeTabConfig.scrollable ? (
            <ScrollArea
              w={'100%'}
              scrollbars="x"
              type="always"
              offsetScrollbars
              scrollbarSize={10}
            >
              {renderTable()}
            </ScrollArea>
          ) : (
            renderTable()
          )}

          {activeTabConfig.loading &&
            Array(5)
              .fill(0)
              .map((_, index) => (
                <Skeleton
                  w={'100%'}
                  key={index}
                  h={28}
                  mt="sm"
                  animate={true}
                />
              ))}

          {/* </Paper> */}
          {!activeTabConfig?.hidePagination && (
            <Group justify="space-between" mt={50} mb={100}>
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
    </Paper>
  );
};

export default DynamicTable;
