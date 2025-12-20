import Can from '@/components/Can';
import ContentWrapper from '@/components/ContentWrapper';
import DynamicTable, { TabConfig } from '@/components/DynamicTable';
import { FilterModal, FilterField } from '@/components/FilterModal';
import RemitDetailsModal from '@/components/remittance/RemitDetailsModal';
import { PermissionAdminModules } from '@/constants/permissions';
import { errorNotification, successNotification } from '@/helpers/notification';
import { useGet, usePost } from '@/hooks/react-query/react-query';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { axios } from '@/config/axios';
import { getRemittanceStatusInfo } from '@/utils';
import { formatIsoDateOnly, formatToPeso } from '@/utils/formatters';
import {
  ActionIcon,
  Badge,
  Checkbox,
  Group,
  Menu,
  Table,
  Text,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconAlertTriangle,
  IconDotsVertical,
  IconEye,
} from '@tabler/icons-react';
import { useState } from 'react';

function Remittance() {
  useDashboardSelector('remittance');
  // states
  const [params, setParams] = useState({
    search: '',
    limit: '',
    page: 1,
  });
  const [pendingParams, setPendingParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$eq:pending',
  });
  const [submittedParams, setSubmittedParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$eq:for_approval',
  });
  const [approvedParams, setApprovedParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$eq:approved',
  });
  const [declinedParams, setDeclinedParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$eq:rejected',
  });
  const [viewId, setViewId] = useState('');
  const [viewDate, setViewDate] = useState('');
  // Selection state - track selected IDs per tab (0: All, 1: Pending, 2: Submitted, 3: Approved, 4: Declined)
  const [selectedIds, setSelectedIds] = useState<Record<number, Set<string>>>({
    0: new Set(),
    1: new Set(),
    2: new Set(),
    3: new Set(),
    4: new Set(),
  });
  //
  const [opened, { open, close }] = useDisclosure();
  const [
    filterModalOpened,
    { open: openFilterModal, close: closeFilterModal },
  ] = useDisclosure();
  const [activeFilterTab, setActiveFilterTab] = useState<number>(0);

  // Filter fields configuration for Remittance
  const remittanceFilterFields: FilterField[] = [
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { value: 'pending', label: 'Pending' },
        { value: 'for_approval', label: 'For Approval' },
        { value: 'approved', label: 'Approved' },
        { value: 'rejected', label: 'Rejected' },
      ],
    },
    {
      name: 'overdue',
      label: 'Overdue',
      type: 'switch',
    },
    {
      name: 'total_profit',
      label: 'Total Sales',
      type: 'number',
      numberType: 'range',
    },
    {
      name: 'created_at',
      label: 'Date',
      type: 'dateRange',
      dateFromField: 'created_at_from',
      dateToField: 'created_at_to',
    },
  ];

  // Helper to extract current filter values from params
  const getCurrentFilters = (currentParams: any) => {
    const filters: Record<string, any> = {};
    if (currentParams['filter.status']) {
      const statusValue = currentParams['filter.status'].replace('$eq:', '');
      filters.status = statusValue;
    }
    if (currentParams['filter.overdue']) {
      const overdueValue = currentParams['filter.overdue'].replace('$eq:', '');
      filters.overdue = overdueValue === 'true';
    }
    // Extract total_profit range filters (can be array or single value)
    const profitFilter = currentParams['filter.total_profit'];
    if (profitFilter) {
      const profitFilters = Array.isArray(profitFilter)
        ? profitFilter
        : [profitFilter];
      profitFilters.forEach((filter: string) => {
        if (filter.startsWith('$gte:')) {
          const value = filter.replace('$gte:', '');
          filters.total_profit_min = parseFloat(value);
        } else if (filter.startsWith('$lte:')) {
          const value = filter.replace('$lte:', '');
          filters.total_profit_max = parseFloat(value);
        }
      });
    }
    // Extract date range filters (can be array or single value)
    const dateFilter = currentParams['filter.created_at'];
    if (dateFilter) {
      const dateFilters = Array.isArray(dateFilter) ? dateFilter : [dateFilter];
      dateFilters.forEach((filter: string) => {
        if (filter.startsWith('$gte:')) {
          const value = filter.replace('$gte:', '');
          filters.created_at_from = value;
        } else if (filter.startsWith('$lte:')) {
          const value = filter.replace('$lte:', '');
          filters.created_at_to = value;
        }
      });
    }
    return filters;
  };

  // Helper to get params setter based on tab index
  const getParamsSetter = (tabIndex: number) => {
    switch (tabIndex) {
      case 0:
        return setParams;
      case 1:
        return setPendingParams;
      case 2:
        return setSubmittedParams;
      case 3:
        return setApprovedParams;
      case 4:
        return setDeclinedParams;
      default:
        return setParams;
    }
  };

  // Helper to get current params based on tab index
  const getCurrentParams = (tabIndex: number) => {
    switch (tabIndex) {
      case 0:
        return params;
      case 1:
        return pendingParams;
      case 2:
        return submittedParams;
      case 3:
        return approvedParams;
      case 4:
        return declinedParams;
      default:
        return params;
    }
  };

  // Handle filter button click
  const handleFilterClick = (tabIndex: number) => {
    setActiveFilterTab(tabIndex);
    openFilterModal();
  };
  console.log(handleFilterClick);

  // Handle filter apply
  const handleFilterApply = (filters: Record<string, any>) => {
    const setParamsFn = getParamsSetter(activeFilterTab);
    const currentParams = getCurrentParams(activeFilterTab);

    // Start with base params (search, limit, page)
    const newParams: any = {
      search: currentParams.search || '',
      limit: currentParams.limit || '',
      page: 1, // Reset to page 1 when filters change
    };

    // Track date range and number range filters separately
    const dateFromFilter = filters['filter.created_at_from'];
    const dateToFilter = filters['filter.created_at_to'];
    const profitMinFilter = filters['filter.total_profit_min'];
    const profitMaxFilter = filters['filter.total_profit_max'];

    // Merge filter params (filters already have 'filter.' prefix)
    Object.keys(filters).forEach((key) => {
      const value = filters[key];
      if (value !== undefined && value !== null && value !== '') {
        // Skip range filters - handle them separately
        if (
          key === 'filter.created_at_from' ||
          key === 'filter.created_at_to' ||
          key === 'filter.total_profit_min' ||
          key === 'filter.total_profit_max'
        ) {
          return;
        }
        newParams[key] = value;
      }
    });

    // Handle date range filters - use array to support multiple values for same key
    if (dateFromFilter || dateToFilter) {
      const dateFilters: string[] = [];
      if (dateFromFilter) {
        dateFilters.push(dateFromFilter);
      }
      if (dateToFilter) {
        dateFilters.push(dateToFilter);
      }
      if (dateFilters.length > 0) {
        // URLSearchParams will handle arrays by creating multiple query params with same key
        newParams['filter.created_at'] = dateFilters;
      }
    }

    // Handle number range filters - use array to support multiple values for same key
    if (profitMinFilter || profitMaxFilter) {
      const profitFilters: string[] = [];
      if (profitMinFilter) {
        profitFilters.push(profitMinFilter);
      }
      if (profitMaxFilter) {
        profitFilters.push(profitMaxFilter);
      }
      if (profitFilters.length > 0) {
        // URLSearchParams will handle arrays by creating multiple query params with same key
        newParams['filter.total_profit'] = profitFilters;
      }
    }

    setParamsFn(newParams);
  };

  // Handle filter cancel
  const handleFilterCancel = () => {
    // Reset filters to initial state (no filters for All tab, keep status for others)
    const setParamsFn = getParamsSetter(activeFilterTab);
    const currentParams = getCurrentParams(activeFilterTab);

    if (activeFilterTab === 0) {
      // All tab - remove all filters
      setParamsFn({
        search: currentParams.search || '',
        limit: currentParams.limit || '',
        page: currentParams.page || 1,
      } as any);
    } else {
      // Other tabs - keep their default status filter
      const statusFilters: Record<number, string> = {
        1: 'pending',
        2: 'for_approval',
        3: 'approved',
        4: 'rejected',
      };
      setParamsFn({
        search: currentParams.search || '',
        limit: currentParams.limit || '',
        page: currentParams.page || 1,
        'filter.status': `$eq:${statusFilters[activeFilterTab]}`,
      } as any);
    }
  };
  // queries
  const { data, isLoading, isRefetching, refetch } = useGet(
    `/admin/remittance`,
    ['getHubRemittance'],
    params,
  );
  const {
    data: pendingData,
    isLoading: pendingLoading,
    isRefetching: pendingRefetching,
  } = useGet(`/admin/remittance`, ['getPendingHubRemittance'], pendingParams);
  const {
    data: submittedData,
    isLoading: submittedLoading,
    isRefetching: submittedRefetching,
  } = useGet(
    `/admin/remittance`,
    ['getSubmittedHubRemittance'],
    submittedParams,
  );
  const {
    data: approvedData,
    isLoading: approvedLoading,
    isRefetching: approvedRefetching,
  } = useGet(`/admin/remittance`, ['getApprovedHubRemittance'], approvedParams);
  const {
    data: declineData,
    isLoading: declineLoading,
    isRefetching: declineRefetching,
  } = useGet(`/admin/remittance`, ['getDeclinedHubRemittance'], declinedParams);

  // Export mutation with blob response handling
  const { mutate: exportRemittance } = usePost('/admin/remittance/export', {
    mutationFn: async (data: { ids: string[] }): Promise<Blob> => {
      const response = await axios.post('/admin/remittance/export', data, {
        responseType: 'blob',
      });
      // The interceptor returns response.data, which for blob is the blob itself
      return response instanceof Blob
        ? response
        : (response as unknown as Blob);
    },
  });

  const Row = ({ data, tabIndex }: any) => {
    const isSelected = selectedIds[tabIndex]?.has(data?._id) ?? false;

    const handleToggle = () => {
      setSelectedIds((prev) => {
        const newSet = new Set(prev[tabIndex] || []);
        if (isSelected) {
          newSet.delete(data?._id);
        } else {
          newSet.add(data?._id);
        }
        return { ...prev, [tabIndex]: newSet };
      });
    };

    return (
      <Table.Tr>
        <Table.Td>
          <Checkbox checked={isSelected} onChange={handleToggle} />
        </Table.Td>
        <Table.Td>{data?.hub ?? ''}</Table.Td>
        <Table.Td>{formatIsoDateOnly(data?.created_at)}</Table.Td>
        <Table.Td>{formatToPeso(data?.total_profit)}</Table.Td>
        <Table.Td>
          <Group gap="xs" align="center">
            <Badge color={getRemittanceStatusInfo(data?.status).color}>
              {getRemittanceStatusInfo(data.status).label}
            </Badge>
            {data?.overdue && (
              <Badge
                color="orange"
                variant="light"
                leftSection={<IconAlertTriangle size={12} />}
              >
                Overdue
              </Badge>
            )}
          </Group>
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
              <Can I={PermissionAdminModules.remittance.DETAILS}>
                <Menu.Item
                  leftSection={<IconEye size={14} />}
                  onClick={() => {
                    setViewId(data?._id);
                    setViewDate(formatIsoDateOnly(data?.created_at));
                    open();
                  }}
                >
                  View Details
                </Menu.Item>
              </Can>
              {/* {data.status === '1' && (
                <Menu.Item leftSection={<IconSend size={14} />} color="blue">
                  Send for Approval
                </Menu.Item>
              )} */}
            </Menu.Dropdown>
          </Menu>
        </Table.Td>
      </Table.Tr>
    );
  };

  const handleColumnSort = (key: string, direction: 'asc' | 'desc') => {
    console.log(`Sorting by ${key} in ${direction} order`);
  };

  // Helper function to create checkbox header
  const createCheckboxHeader = (tabIndex: number, docs: any[]) => {
    const currentSelected = selectedIds[tabIndex] || new Set();
    const allIds = docs?.map((doc: any) => doc._id) || [];
    const allSelected =
      allIds.length > 0 &&
      allIds.every((id: string) => currentSelected.has(id));
    const someSelected =
      allIds.some((id: string) => currentSelected.has(id)) && !allSelected;

    const handleSelectAll = () => {
      setSelectedIds((prev) => {
        if (allSelected) {
          // Deselect all
          return { ...prev, [tabIndex]: new Set() };
        } else {
          // Select all
          return { ...prev, [tabIndex]: new Set(allIds) };
        }
      });
    };

    return (
      <Checkbox
        checked={allSelected}
        indeterminate={someSelected}
        onChange={handleSelectAll}
      />
    );
  };

  const rows = data?.docs?.map((val: any) => (
    <Row key={val._id} data={val} tabIndex={0} />
  ));
  const pendingRows = pendingData?.docs?.map((val: any) => (
    <Row key={val._id} data={val} tabIndex={1} />
  ));
  const submittedRows = submittedData?.docs?.map((val: any) => (
    <Row key={val._id} data={val} tabIndex={2} />
  ));
  const approvedRows = approvedData?.docs?.map((val: any) => (
    <Row key={val._id} data={val} tabIndex={3} />
  ));
  const declinedRows = declineData?.docs?.map((val: any) => (
    <Row key={val._id} data={val} tabIndex={4} />
  ));

  // Export handler
  const handleExport = (tabIndex: number) => {
    const selected = Array.from(selectedIds[tabIndex] || []);
    if (selected.length === 0) {
      errorNotification('Please select at least one remittance to export.');
      return;
    }

    exportRemittance(
      { ids: selected },
      {
        onSuccess: (response: any) => {
          // Handle blob response - check if it's already a Blob or needs conversion
          let blob: Blob;
          if (response instanceof Blob) {
            blob = response;
          } else if (response?.data instanceof Blob) {
            blob = response.data;
          } else {
            // Convert to blob if it's a string or other format
            blob = new Blob([response], { type: 'text/csv' });
          }

          // Create blob URL and trigger download
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `remittance-export-${new Date().toISOString()}.csv`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);

          successNotification('Remittance exported successfully.');
        },
        onError: (error: any) => {
          errorNotification(
            `Failed to export remittance: ${error?.message || 'Unknown error'}`,
          );
        },
      },
    );
  };

  const getColumnsData = (tabIndex: number, docs: any[]) => [
    createCheckboxHeader(tabIndex, docs),
    {
      label: 'Hub',
      key: 'hub',
      sortable: true,
      onSort: handleColumnSort,
    },
    {
      label: 'Date',
      key: 'date',
      sortable: true,
      onSort: handleColumnSort,
    },
    {
      label: 'Total Sales',
      key: 'totalSales',
      sortable: true,
      onSort: handleColumnSort,
    },
    {
      label: 'Status',
      key: 'status',
      sortable: true,
      onSort: handleColumnSort,
    },
    'Action',
  ];

  const tabConfig: TabConfig[] = [
    {
      label: 'All',
      data: {
        docs: data?.docs || [],
        totalDocs: data?.totalDocs,
        pagingCounter: data?.pagingCounter,
        totalPages: data?.totalPages,
        page: data?.page,
      },
      loading: isLoading || isRefetching,
      columns: getColumnsData(0, data?.docs || []),
      onSearch: (value: any) => {
        setParams((prev) => ({ ...prev, search: value, page: 1 }));
      },
      onSort: (value: any) => {
        console.log('Sort:', value);
      },
      // onFilter: () => {
      //   handleFilterClick(0);
      // },
      ...(selectedIds[0]?.size > 0 && {
        onExport: () => {
          handleExport(0);
        },
      }),
      emptyMessage: 'No Remittances.',
      setParams: setParams,
      params: params,
      rows: rows,
      scrollable: true,
    },
    {
      label: 'Pending',
      data: {
        docs: pendingData?.docs || [],
        totalDocs: pendingData?.totalDocs,
        pagingCounter: pendingData?.pagingCounter,
        totalPages: pendingData?.totalPages,
        page: pendingData?.page,
      },
      loading: pendingLoading || pendingRefetching,
      columns: getColumnsData(1, pendingData?.docs || []),
      onSearch: (value: any) => {
        setPendingParams((prev) => ({ ...prev, search: value, page: 1 }));
      },
      onSort: (value: any) => {
        console.log('Sort:', value);
      },
      // onFilter: () => {
      //   handleFilterClick(1);
      // },
      ...(selectedIds[1]?.size > 0 && {
        onExport: () => {
          handleExport(1);
        },
      }),
      emptyMessage: 'No Pending Remittances.',
      setParams: setPendingParams,
      params: pendingParams,
      rows: pendingRows,
      scrollable: true,
    },
    {
      label: 'Submitted',
      data: {
        docs: submittedData?.docs || [],
        totalDocs: submittedData?.totalDocs,
        pagingCounter: submittedData?.pagingCounter,
        totalPages: submittedData?.totalPages,
        page: submittedData?.page,
      },
      loading: submittedLoading || submittedRefetching,
      columns: getColumnsData(2, submittedData?.docs || []),
      onSearch: (value: any) => {
        setSubmittedParams((prev) => ({ ...prev, search: value, page: 1 }));
      },
      onSort: (value: any) => {
        console.log('Sort:', value);
      },
      // onFilter: () => {
      //   handleFilterClick(2);
      // },
      ...(selectedIds[2]?.size > 0 && {
        onExport: () => {
          handleExport(2);
        },
      }),
      emptyMessage: 'No Submitted Remittances.',
      setParams: setSubmittedParams,
      params: submittedParams,
      rows: submittedRows,
      scrollable: true,
    },
    {
      label: 'Approved',
      data: {
        docs: approvedData?.docs || [],
        totalDocs: approvedData?.totalDocs,
        pagingCounter: approvedData?.pagingCounter,
        totalPages: approvedData?.totalPages,
        page: approvedData?.page,
      },
      loading: approvedLoading || approvedRefetching,
      columns: getColumnsData(3, approvedData?.docs || []),
      onSearch: (value: any) => {
        setApprovedParams((prev) => ({ ...prev, search: value, page: 1 }));
      },
      onSort: (value: any) => {
        console.log('Sort:', value);
      },
      // onFilter: () => {
      //   handleFilterClick(3);
      // },
      ...(selectedIds[3]?.size > 0 && {
        onExport: () => {
          handleExport(3);
        },
      }),
      emptyMessage: 'No Approved Remittances.',
      setParams: setApprovedParams,
      params: approvedParams,
      rows: approvedRows,
      scrollable: true,
    },
    {
      label: 'Declined',
      data: {
        docs: declineData?.docs || [],
        totalDocs: declineData?.totalDocs,
        pagingCounter: declineData?.pagingCounter,
        totalPages: declineData?.totalPages,
        page: declineData?.page,
      },
      loading: declineLoading || declineRefetching,
      columns: getColumnsData(4, declineData?.docs || []),
      onSearch: (value: any) => {
        setDeclinedParams((prev) => ({ ...prev, search: value, page: 1 }));
      },
      onSort: (value: any) => {
        console.log('Sort:', value);
      },
      // onFilter: () => {
      //   handleFilterClick(4);
      // },
      ...(selectedIds[4]?.size > 0 && {
        onExport: () => {
          handleExport(4);
        },
      }),
      emptyMessage: 'No Declined Remittances.',
      setParams: setDeclinedParams,
      params: declinedParams,
      rows: declinedRows,
      scrollable: true,
    },
  ];
  return (
    <>
      <ContentWrapper>
        <DynamicTable tabsConfig={tabConfig} tabType="segmented" />
      </ContentWrapper>
      {opened && (
        <RemitDetailsModal
          close={close}
          id={viewId}
          opened={opened}
          date={viewDate}
          refetch={refetch}
        />
      )}
      <FilterModal
        opened={filterModalOpened}
        onClose={closeFilterModal}
        onApply={handleFilterApply}
        onCancel={handleFilterCancel}
        fields={remittanceFilterFields}
        initialValues={getCurrentFilters(getCurrentParams(activeFilterTab))}
        title="Filter Remittances"
      />
    </>
  );
}

export default Remittance;
