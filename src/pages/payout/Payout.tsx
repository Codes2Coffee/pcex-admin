import ContentWrapper from '@/components/ContentWrapper';
import DynamicTable, { TabConfig } from '@/components/DynamicTable';
import { errorNotification, successNotification } from '@/helpers/notification';
import { useGet, usePost } from '@/hooks/react-query/react-query';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { getPayoutStatus } from '@/utils';
import {
  formatIsoDateOnly,
  formatToPeso,
  maskAccountName,
  maskAccountNumber,
  // maskAccountNumber,
  // truncateString,
} from '@/utils/formatters';
import { axios } from '@/config/axios';
import { ActionIcon, Checkbox, Menu, Stack, Table, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconCreditCardPay,
  IconDotsVertical,
  IconEye,
} from '@tabler/icons-react';
import { useState } from 'react';
import { DisburseModal } from './DisburseModal';
import { PayoutDetailsModal } from './PayoutDetails';
import Can from '@/components/Can';
import { PermissionAdminModules } from '@/constants/permissions';
import { FilterField, FilterModal } from '@/components/FilterModal';

function Payout() {
  useDashboardSelector('payout');
  const [disburseOpened, { open: disburseOpen, close: disburseClose }] =
    useDisclosure(false);
  const [opened, { open, close }] = useDisclosure(false);
  const [filterOpened, { open: filterOpen, close: filterClose }] =
    useDisclosure();
  const [activeFilterTab, setActiveFilterTab] = useState<number>(0);
  const [selectedId, setSelectedId] = useState('');
  // Selection state - track selected IDs per tab (0: All, 1: Generated, 2: Disbursed)
  const [selectedIds, setSelectedIds] = useState<Record<number, Set<string>>>({
    0: new Set(),
    1: new Set(),
    2: new Set(),
  });
  const [params, setParams] = useState({
    search: '',
    limit: '',
    page: 1,
  });
  const [generatedParams, setGeneratedParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$eq:generated',
  });
  const [disbursedParams, setDisbursedParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$eq:disbursed',
  });

  //
  const { data, isLoading, refetch, isRefetching } = useGet(
    '/admin/payout',
    ['getAllAdminPayouts'],
    params,
  );
  const {
    data: generatedData,
    isLoading: generatedLoading,
    refetch: generatedRefetch,
    isRefetching: generatedRefetching,
  } = useGet('/admin/payout', ['getGeneratedPayouts'], generatedParams);
  const {
    data: disbursedData,
    isLoading: disbursedLoading,
    refetch: disbursedRefetch,
    isRefetching: disbursedRefetching,
  } = useGet('/admin/payout', ['getDisbursedPayouts'], disbursedParams);

  const { data: hubsData } = useGet('/admin/hub/select', ['getHubs']);

  // Export mutation with blob response handling
  const { mutate: exportPayout } = usePost('/admin/payout/export', {
    mutationFn: async (data: { ids: string[] }): Promise<Blob> => {
      const response = await axios.post('/admin/payout/export', data, {
        responseType: 'blob',
      });
      // The interceptor returns response.data, which for blob is the blob itself
      return response instanceof Blob
        ? response
        : (response as unknown as Blob);
    },
  });

  //

  const payoutFilterFields: FilterField[] = [
    {
      name: 'hub_id',
      label: 'Hub',
      type: 'select',
      options: hubsData
        ? hubsData.map((val: any) => ({
            value: val?._id,
            label: val?.name,
          }))
        : [],
    },
    {
      name: 'amount',
      label: 'Total Amount',
      type: 'number',
      numberType: 'range',
      directParam: true,
    },
    {
      name: 'disbursed_amount',
      label: 'Net Amount',
      type: 'number',
      numberType: 'range',
      directParam: true,
    },
    {
      name: 'total_deduction',
      label: 'Deduction',
      type: 'number',
      numberType: 'range',
      directParam: true,
    },
    {
      name: 'date_preset',
      label: 'Date',
      type: 'datePreset',
      options: [
        { value: 'all', label: 'All' },
        { value: 'today', label: 'Today' },
        { value: 'this_week', label: 'This Week' },
        { value: 'this_month', label: 'This Month' },
        { value: 'last_month', label: 'Last Month' },
        { value: 'this_year', label: 'This Year' },
        { value: 'custom', label: 'Custom' },
      ],
      dateStartField: 'date_start',
      dateEndField: 'date_end',
    },
  ];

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
      <Table.Tr key={data?._id}>
        <Table.Td>
          <Checkbox checked={isSelected} onChange={handleToggle} />
        </Table.Td>
        <Table.Td>{data?.batch_id}</Table.Td>
        <Table.Td>{formatIsoDateOnly(data?.created_at)}</Table.Td>
        <Table.Td>
          <Text fw={500}>{data?.hub}</Text>
          {data.status === 'Generated' && (
            <Text size="sm" c="dimmed">
              {/* Pending {data.pendingSince} */}
            </Text>
          )}
        </Table.Td>
        <Table.Td>
          <Text fw={600}>{formatToPeso(data?.amount)}</Text>
          <Text size="sm" c="dimmed">
            {/* {data.type} • {truncateString(data.bank, 10)}{' '}
            {maskAccountNumber(data.account)} */}
          </Text>
        </Table.Td>

        <Table.Td>
          <Text fw={600}>{formatToPeso(data.disbursed_amount)}</Text>
        </Table.Td>
        <Table.Td>
          <Text c="red">-{formatToPeso(data.total_deduction)}</Text>
        </Table.Td>
        <Table.Td>
          <Stack gap={0}>
            <Text size="sm" fw={500}>
              {data?.bank?.account_name
                ? maskAccountName(data?.bank?.account_name)
                : '-'}
            </Text>
            <Text size="xs" c="dimmed">
              {data?.bank?.account_number
                ? maskAccountNumber(data.bank.account_number, {
                    type: 'bank',
                    maskChar: '•',
                    visibleStart: 2,
                    visibleEnd: 2,
                    prefix: data?.bank?.bank_name || '',
                  })
                : '-'}
            </Text>
          </Stack>
        </Table.Td>
        <Table.Td>
          {getPayoutStatus(data?.status)}
          {data.disbursed_date && (
            <Text size="xs" c="dimmed" mt={4}>
              Completed: {formatIsoDateOnly(data.disbursed_date)}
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
              <Can I={PermissionAdminModules.payout.DETAILS}>
                <Menu.Item
                  leftSection={<IconEye size={14} />}
                  onClick={() => {
                    setSelectedId(data?._id);
                    open();
                  }}
                >
                  View Details
                </Menu.Item>
              </Can>
              {data.status === 'generated' && (
                <>
                  <Can I={PermissionAdminModules.payout.UPDATE}>
                    <Menu.Item
                      leftSection={<IconCreditCardPay size={14} />}
                      color="green"
                      onClick={() => {
                        setSelectedId(data?._id);
                        disburseOpen();
                      }}
                    >
                      Disburse
                    </Menu.Item>
                  </Can>
                </>
              )}
            </Menu.Dropdown>
          </Menu>
        </Table.Td>
      </Table.Tr>
    );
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

  // Export handler
  const handleExport = (tabIndex: number) => {
    const selected = Array.from(selectedIds[tabIndex] || []);
    if (selected.length === 0) {
      errorNotification('Please select at least one payout to export.');
      return;
    }

    exportPayout(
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
          link.download = `payout-export-${new Date().toISOString()}.csv`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);

          successNotification('Payout exported successfully.');
        },
        onError: (error: any) => {
          errorNotification(
            `Failed to export payout: ${error?.message || 'Unknown error'}`,
          );
        },
      },
    );
  };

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
    // Extract total_profit range filters
    if (
      currentParams.total_profit_min !== undefined &&
      currentParams.total_profit_min !== null &&
      currentParams.total_profit_min !== ''
    ) {
      filters.total_profit_min = parseFloat(currentParams.total_profit_min);
    }
    if (
      currentParams.total_profit_max !== undefined &&
      currentParams.total_profit_max !== null &&
      currentParams.total_profit_max !== ''
    ) {
      filters.total_profit_max = parseFloat(currentParams.total_profit_max);
    }
    // Extract date preset filters
    if (
      currentParams.date_preset !== undefined &&
      currentParams.date_preset !== null &&
      currentParams.date_preset !== ''
    ) {
      filters.date_preset = currentParams.date_preset;
      // If custom preset, include date_start and date_end
      if (currentParams.date_preset === 'custom') {
        if (currentParams.date_start) {
          filters.date_start = currentParams.date_start;
        }
        if (currentParams.date_end) {
          filters.date_end = currentParams.date_end;
        }
      }
    }
    return filters;
  };

  // Helper to get params setter based on tab index
  const getParamsSetter = (tabIndex: number) => {
    switch (tabIndex) {
      case 0:
        return setParams;
      case 1:
        return setGeneratedParams;
      case 2:
        return setDisbursedParams;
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
        return generatedParams;
      case 2:
        return disbursedParams;
      default:
        return params;
    }
  };

  // Handle filter button click
  const handleFilterClick = (tabIndex: number) => {
    setActiveFilterTab(tabIndex);
    filterOpen();
  };

  // Handle filter apply
  const handleFilterApply = (filters: Record<string, any>) => {
    console.log('active tab', activeFilterTab);
    const setParamsFn = getParamsSetter(activeFilterTab);
    const currentParams: any = getCurrentParams(activeFilterTab);

    // Start with base params (search, limit, page)
    const newParams: any = {
      search: currentParams.search || '',
      limit: currentParams.limit || '',
      page: 1, // Reset to page 1 when filters change
    };

    if (currentParams['filter.status']) {
      newParams['filter.status'] = currentParams['filter.status'];
    }

    // Merge filter params
    Object.keys(filters).forEach((key) => {
      const value = filters[key];
      if (value !== undefined && value !== null && value !== '') {
        // All filters from FilterModal are already in the correct format
        // (direct params for total_profit_min/max, date_preset, date_start/end, and filter.* for others)
        newParams[key] = value;
      }
    });
    console.log(newParams);
    setParamsFn(newParams);
  };

  const getColumnsData = (tabIndex: number, docs: any[]) => [
    createCheckboxHeader(tabIndex, docs),
    'Batch ID',
    'Date',
    'Hub',
    'Total Amount',
    'Net Amount',
    'Deductions',
    'Bank Details',
    'Status',
    'Action',
  ];

  const rows = data?.docs?.map((val: any) => (
    <Row key={val._id} data={val} tabIndex={0} />
  ));
  const generatedRows = generatedData?.docs?.map((val: any) => (
    <Row key={val._id} data={val} tabIndex={1} />
  ));
  const disbursedRows = disbursedData?.docs?.map((val: any) => (
    <Row key={val._id} data={val} tabIndex={2} />
  ));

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
      onFilter: () => {
        handleFilterClick(0);
      },
      ...(selectedIds[0]?.size > 0 && {
        onExport: () => {
          handleExport(0);
        },
      }),
      emptyMessage: 'No Payouts.',
      setParams: setParams,
      params: params,
      rows: rows,
      scrollable: true,
    },
    {
      label: 'Generated',
      data: {
        docs: generatedData?.docs || [],
        totalDocs: generatedData?.totalDocs,
        pagingCounter: generatedData?.pagingCounter,
        totalPages: generatedData?.totalPages,
        page: generatedData?.page,
      },
      loading: generatedLoading || generatedRefetching,
      columns: getColumnsData(1, generatedData?.docs || []),
      onSearch: (value: any) => {
        setGeneratedParams((prev) => ({ ...prev, search: value, page: 1 }));
      },
      onSort: (value: any) => {
        console.log('Sort:', value);
      },
      onFilter: () => {
        handleFilterClick(1);
      },
      ...(selectedIds[1]?.size > 0 && {
        onExport: () => {
          handleExport(1);
        },
      }),
      emptyMessage: 'No Generated Payouts.',
      setParams: setGeneratedParams,
      params: generatedParams,
      rows: generatedRows,
      scrollable: true,
    },
    {
      label: 'Disbursed',
      data: {
        docs: disbursedData?.docs || [],
        totalDocs: disbursedData?.totalDocs,
        pagingCounter: disbursedData?.pagingCounter,
        totalPages: disbursedData?.totalPages,
        page: disbursedData?.page,
      },
      loading: disbursedLoading || disbursedRefetching,
      columns: getColumnsData(2, disbursedData?.docs || []),
      onSearch: (value: any) => {
        setDisbursedParams((prev) => ({ ...prev, search: value, page: 1 }));
      },
      onSort: (value: any) => {
        console.log('Sort:', value);
      },
      onFilter: () => {
        handleFilterClick(2);
      },
      ...(selectedIds[2]?.size > 0 && {
        onExport: () => {
          handleExport(2);
        },
      }),
      emptyMessage: 'No Disbursed Payouts.',
      setParams: setDisbursedParams,
      params: disbursedParams,
      rows: disbursedRows,
      scrollable: true,
    },
  ];
  return (
    <>
      <ContentWrapper>
        <DynamicTable tabsConfig={tabConfig} tabType="segmented" />
      </ContentWrapper>
      {disburseOpened && (
        <DisburseModal
          disbursementId={selectedId}
          onClose={() => {
            setSelectedId('');
            disburseClose();
          }}
          refetch={() => {
            refetch();
            generatedRefetch();
            disbursedRefetch();
          }}
          opened={disburseOpened}
        />
      )}
      {opened && (
        <PayoutDetailsModal
          id={selectedId}
          onClose={() => {
            setSelectedId('');
            close();
          }}
          opened={opened}
        />
      )}
      <FilterModal
        opened={filterOpened}
        onClose={filterClose}
        onApply={handleFilterApply}
        fields={payoutFilterFields}
        initialValues={getCurrentFilters(getCurrentParams(activeFilterTab))}
        title="Filter Payouts"
      />
    </>
  );
}

export default Payout;
