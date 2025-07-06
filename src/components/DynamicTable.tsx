import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  ReactNode,
} from 'react';
import {
  Table,
  Pagination,
  Group,
  TextInput,
  Button,
  Text,
  NativeSelect,
  Skeleton,
  Paper,
  Stack,
  Center,
  Flex,
  ScrollArea,
  Box,
  Chip,
  SegmentedControl,
  NavLink,
  Badge,
  Divider,
  ActionIcon,
} from '@mantine/core';
import {
  IconSearch,
  IconFilter,
  IconSortAscending,
  IconFileExport,
  IconPlus,
  IconArrowUp,
  IconArrowDown,
} from '@tabler/icons-react';
import BlueButton from './BlueButton';
import debounce from 'lodash.debounce';

export type TabType = 'buttons' | 'chips' | 'segmented' | 'sidebar';

export interface ColumnConfig {
  label: string | React.ReactNode;
  key?: string;
  onSort?: (key: string, direction: 'asc' | 'desc') => void;
  sortable?: boolean;
}

export interface TabConfig {
  label: string;
  data: any;
  tabIcon?: React.ComponentType<any>;
  loading: boolean;
  columns: (string | React.ReactNode | ColumnConfig)[];
  onSearch?: (value: string) => void;
  onSort?: (value: string) => void;
  onFilter?: (value?: any) => void;
  onExport?: () => void;
  onAddNew?: () => void;
  emptyMessage?: string | ReactNode;
  setParams?: React.Dispatch<React.SetStateAction<any>>;
  params?: any;
  rows: any;
  createLabel?: string;
  hidePagination?: boolean;
  topElements?: React.ReactNode;
  addLabel?: string;
  scrollable?: boolean;
  minWidth?: number;
  count?: number; // Optional count for badges
}

interface DynamicTableProps {
  tabsConfig: TabConfig[];
  tabType?: TabType;
  sidebarWidth?: number;
}

const DynamicTable: React.FC<DynamicTableProps> = ({
  tabsConfig,
  tabType = 'buttons',
  sidebarWidth = 250,
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortState, setSortState] = useState<Record<string, 'asc' | 'desc'>>(
    {},
  );

  useEffect(() => {
    setCurrentPage(1);
    setSearchTerm('');
  }, [activeTab]);

  const activeTabConfig = tabsConfig[activeTab];

  const debouncedSearch = useMemo(() => {
    return debounce((value: string) => {
      activeTabConfig.onSearch?.(value);
    }, 500); // 500ms debounce delay
  }, [activeTabConfig]);

  // On unmount: cancel debounce to avoid memory leaks
  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  const handleSearch = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.currentTarget.value;
      setSearchTerm(value);
      debouncedSearch(value);
    },
    [debouncedSearch],
  );

  console.log('loading', activeTabConfig.loading);

  const handleColumnSort = (column: ColumnConfig) => {
    if (!column.key) return;

    const newDirection = sortState[column.key] === 'asc' ? 'desc' : 'asc';
    const newSortState = { [column.key]: newDirection } as Record<
      string,
      'asc' | 'desc'
    >;

    setSortState(newSortState);

    // First try to use column-specific sort handler
    if (column.onSort) {
      column.onSort(column.key, newDirection);
    }
    // Fall back to global sort handler (backward compatible)
    else if (activeTabConfig.onSort) {
      activeTabConfig.onSort(`${column.key}:${newDirection}`);
    }
  };

  const isColumnConfig = (
    col: string | ColumnConfig | React.ReactNode,
  ): col is ColumnConfig => {
    return typeof col === 'object' && col !== null && 'label' in col;
  };

  const renderColumnHeader = (
    column: string | ColumnConfig | React.ReactNode,
    index: number,
  ) => {
    // Simple case - just a string or React node that's not a ColumnConfig
    if (typeof column === 'string' || !isColumnConfig(column)) {
      return <Table.Th key={index}>{column}</Table.Th>;
    }

    const columnConfig = column;
    const isSortable =
      columnConfig.sortable ??
      (!!columnConfig.key &&
        (!!columnConfig.onSort || !!activeTabConfig.onSort));
    const currentSort = columnConfig.key ? sortState[columnConfig.key] : null;

    return (
      <Table.Th key={index}>
        <Group gap="xs" align="center" wrap="nowrap">
          {columnConfig.label}
          {isSortable && (
            <ActionIcon
              variant="subtle"
              size="sm"
              onClick={() => handleColumnSort(columnConfig)}
              style={{ cursor: 'pointer' }}
            >
              {currentSort === 'asc' ? (
                <IconArrowUp size={14} />
              ) : currentSort === 'desc' ? (
                <IconArrowDown size={14} />
              ) : (
                <IconSortAscending size={14} />
              )}
            </ActionIcon>
          )}
        </Group>
      </Table.Th>
    );
  };

  const renderTable = () => (
    <>
      <Table
        highlightOnHover
        miw={activeTabConfig.scrollable ? activeTabConfig.minWidth : undefined}
      >
        <Table.Thead>
          <Table.Tr>
            {activeTabConfig.columns.map((column, index) =>
              renderColumnHeader(column, index),
            )}
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {!activeTabConfig.loading && activeTabConfig.rows}
        </Table.Tbody>
      </Table>
      <Divider />
    </>
  );

  const renderTabControls = () => {
    switch (tabType) {
      case 'chips':
        return (
          <Group mb="md">
            {tabsConfig.map((tab, index) => (
              <Chip
                key={index}
                checked={activeTab === index}
                onChange={() => setActiveTab(index)}
                variant={activeTab === index ? 'filled' : 'outline'}
                color="blue"
              >
                {tab.label}
                {tab.count !== undefined && (
                  <Badge ml={8} size="xs" variant="light">
                    {tab.count}
                  </Badge>
                )}
              </Chip>
            ))}
          </Group>
        );

      case 'segmented':
        return (
          <Flex>
            <SegmentedControl
              color="phBlue.9"
              value={activeTab.toString()}
              onChange={(value) => setActiveTab(parseInt(value))}
              data={tabsConfig.map((tab, index) => ({
                value: index.toString(),
                label: tab.label,
              }))}
              // fullWidth
              mb="md"
            />
          </Flex>
        );

      case 'sidebar':
        return (
          <Stack gap={4} w={sidebarWidth}>
            {tabsConfig.map((tab, index) => (
              <NavLink
                key={index}
                label={
                  <Group gap="xs">
                    <Text>{tab.label}</Text>
                    {tab.count !== undefined && (
                      <Badge size="sm" variant="light">
                        {tab.count}
                      </Badge>
                    )}
                  </Group>
                }
                active={activeTab === index}
                onClick={() => setActiveTab(index)}
                leftSection={tab.tabIcon && <tab.tabIcon size={16} />}
              />
            ))}
          </Stack>
        );

      default: // 'buttons'
        return (
          <Flex gap={10} mb="md">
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
                {tab.count !== undefined && (
                  <Badge ml={8} size="xs" variant="light">
                    {tab.count}
                  </Badge>
                )}
              </BlueButton>
            ))}
          </Flex>
        );
    }
  };

  const renderMainContent = () => (
    <Stack style={{ flex: 1, overflow: 'hidden' }}>
      {activeTabConfig.topElements && activeTabConfig.topElements}

      {tabType !== 'sidebar' && tabsConfig.length > 1 && renderTabControls()}

      <Group justify="space-between">
        {activeTabConfig.onSearch ? (
          <TextInput
            leftSection={<IconSearch size={16} />}
            placeholder="Search"
            value={searchTerm}
            onChange={handleSearch}
            style={{ flex: 1, maxWidth: 400 }}
          />
        ) : (
          <div />
        )}

        <Group>
          {activeTabConfig.onFilter && (
            <Button
              variant="subtle"
              onClick={activeTabConfig.onFilter}
              leftSection={<IconFilter size={16} />}
            >
              Filter
            </Button>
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
              leftSection={<IconPlus size={16} />}
              onClick={activeTabConfig.onAddNew}
            >
              {activeTabConfig.addLabel ?? 'Create'}
            </BlueButton>
          )}
        </Group>
      </Group>

      {activeTabConfig?.data?.docs?.length === 0 && !activeTabConfig.loading ? (
        <Center style={{ flex: 1 }}>
          {typeof activeTabConfig.emptyMessage === 'string' ? (
            <Text>{activeTabConfig.emptyMessage ?? 'No Data to Display'}</Text>
          ) : (
            activeTabConfig.emptyMessage
          )}
        </Center>
      ) : (
        <>
          <Box style={{ flex: 1, overflow: 'hidden' }}>
            <ScrollArea
              style={{ height: '100%' }}
              scrollbars={activeTabConfig.scrollable ? 'x' : 'y'}
              type="always"
              pb={'md'}
            >
              {activeTabConfig.loading
                ? Array(5)
                    .fill(0)
                    .map((_, index) => (
                      <Skeleton key={index} w="100%" h={28} mt="sm" animate />
                    ))
                : renderTable()}
            </ScrollArea>
          </Box>

          {!activeTabConfig?.hidePagination && (
            <Group justify="space-between" mt="md">
              <NativeSelect
                data={['10', '20', '50', '100']}
                size="xs"
                value={activeTabConfig?.params?.limit?.toString() || '10'}
                onChange={(e) => {
                  activeTabConfig.setParams?.((prev: any) => ({
                    ...prev,
                    limit: parseInt(e.currentTarget.value),
                  }));
                }}
              />
              <Group>
                <Text size="sm">
                  {activeTabConfig?.data?.pagingCounter}-
                  {activeTabConfig?.data?.totalPages ===
                  activeTabConfig?.data?.page
                    ? activeTabConfig?.data?.totalDocs
                    : activeTabConfig?.data?.page *
                      (activeTabConfig?.params?.limit
                        ? parseInt(activeTabConfig?.params?.limit)
                        : 10)}
                  /{activeTabConfig?.data?.totalDocs}
                </Text>
                <Pagination
                  total={activeTabConfig?.data?.totalPages || 1}
                  value={currentPage}
                  onChange={(val: any) => {
                    setCurrentPage(val);
                    activeTabConfig?.setParams?.((prev: any) => ({
                      ...prev,
                      page: val,
                    }));
                  }}
                  size="sm"
                />
              </Group>
            </Group>
          )}
        </>
      )}
    </Stack>
  );

  return (
    <Box style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Paper
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: tabType === 'sidebar' ? 'row' : 'column',
          overflow: 'hidden',
          gap: 20,
        }}
      >
        {tabType === 'sidebar' && tabsConfig.length > 1 && renderTabControls()}
        {renderMainContent()}
      </Paper>
    </Box>
  );
};

export default DynamicTable;
