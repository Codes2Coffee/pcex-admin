import ContentWrapper from '@/components/ContentWrapper';
import DynamicTable, { TabConfig } from '@/components/DynamicTable';
import { useGet } from '@/hooks/react-query/react-query';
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
import { ActionIcon, Menu, Stack, Table, Text } from '@mantine/core';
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

function Payout() {
  useDashboardSelector('payout');
  const [disburseOpened, { open: disburseOpen, close: disburseClose }] =
    useDisclosure(false);
  const [opened, { open, close }] = useDisclosure(false);
  const [selectedId, setSelectedId] = useState('');
  const [params, setParams] = useState({
    search: '',
    limit: '',
    page: '',
  });
  // const [generatedParams, setGeneratedParams] = useState({
  //   search: '',
  //   limit: '',
  //   page: '',
  //   'filter.status': '$eq:generated',
  // });
  // const [disbursedParams, setDisbursedParams] = useState({
  //   search: '',
  //   limit: '',
  //   page: '',
  //   'filter.status': '$eq:disbursed',
  // });

  //
  const { data, isLoading, refetch, isRefetching } = useGet('/admin/payout', [
    'getAdminPayouts',
    params,
  ]);
  // const {
  //   data: generatedData,
  //   isLoading: generatedLoading,
  //   refetch: generatedRefetch,
  //   isRefetching: generatedRefetching,
  // } = useGet('/admin/payout', ['getAdminPayouts', generatedParams]);
  // const {
  //   data: disbursedData,
  //   isLoading: disbursedLoading,
  //   refetch: disbursedRefetch,
  //   isRefetching: disbursedRefetching,
  // } = useGet('/admin/payout', ['getAdminPayouts', disbursedParams]);

  //

  const Row = ({ data }: any) => {
    return (
      <Table.Tr key={data?._id}>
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

  const rows = data?.docs?.map((val: any) => <Row key={val._id} data={val} />);
  // const generatedRows = generatedData?.docs?.map((val: any) => (
  //   <Row key={val._id} data={val} />
  // ));
  // const disbursedRows = disbursedData?.docs?.map((val: any) => (
  //   <Row key={val._id} data={val} />
  // ));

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
      columns: [
        'Batch ID',
        'Date',
        'Hub',
        'Total Amount',
        'Net Amount',
        'Deductions',
        'Bank Details',
        'Status',
        'Action',
      ],
      onSearch: (value: any) => {
        setParams((prev) => ({ ...prev, search: value }));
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
      emptyMessage: 'No Payouts.',
      setParams: setParams,
      params: params,
      rows: rows,
      scrollable: true,
    },
    // {
    //   label: 'Generated',
    //   data: {
    //     docs: generatedData?.docs || [],
    //     totalDocs: generatedData?.totalDocs,
    //     pagingCounter: generatedData?.pagingCounter,
    //     totalPages: generatedData?.totalPages,
    //     page: generatedData?.page,
    //   },
    //   loading: generatedLoading || generatedRefetching,
    //   columns: [
    //     'Batch ID',
    //     'Date',
    //     'Hub',
    //     'Total Amount',
    //     'Deductions',
    //     'Status',
    //     'Action',
    //   ],
    //   onSearch: (value: any) => {
    //     setGeneratedParams((prev) => ({ ...prev, search: value }));
    //   },
    //   onSort: (value: any) => {
    //     console.log('Sort:', value);
    //   },
    //   onFilter: (value: any) => {
    //     console.log('Filter:', value);
    //   },
    //   onExport: () => {
    //     console.log('Export');
    //   },
    //   emptyMessage: 'No Generated Payouts.',
    //   setParams: setGeneratedParams,
    //   params: generatedParams,
    //   rows: generatedRows,
    // },
    // {
    //   label: 'Disbursed',
    //   data: {
    //     docs: disbursedData?.docs || [],
    //     totalDocs: disbursedData?.totalDocs,
    //     pagingCounter: disbursedData?.pagingCounter,
    //     totalPages: disbursedData?.totalPages,
    //     page: disbursedData?.page,
    //   },
    //   loading: disbursedLoading || disbursedRefetching,
    //   columns: [
    //     'Batch ID',
    //     'Date',
    //     'Hub',
    //     'Total Amount',
    //     'Deductions',
    //     'Status',
    //     'Action',
    //   ],
    //   onSearch: (value: any) => {
    //     setDisbursedParams((prev) => ({ ...prev, search: value }));
    //   },
    //   onSort: (value: any) => {
    //     console.log('Sort:', value);
    //   },
    //   onFilter: (value: any) => {
    //     console.log('Filter:', value);
    //   },
    //   onExport: () => {
    //     console.log('Export');
    //   },
    //   emptyMessage: 'No Disbursed Payouts.',
    //   setParams: setDisbursedParams,
    //   params: disbursedParams,
    //   rows: disbursedRows,
    // },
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
            // generatedRefetch();
            // disbursedRefetch();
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
    </>
  );
}

export default Payout;
