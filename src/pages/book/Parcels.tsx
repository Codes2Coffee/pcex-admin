import ContentWrapper from '@/components/ContentWrapper';
import DynamicTable, { TabConfig } from '@/components/DynamicTable';
import ParcelDetailsModal from '@/components/transactions/ParcelDetailsModal';
import { useDelete, useGet, usePatch } from '@/hooks/react-query/react-query';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { useParcelDetailsModal } from '@/hooks/useParcelDetailsModal';
import { getParcelStatus } from '@/utils';
import {
  formatIsoDate,
  formatToPeso,
  getDeliveryTypeLabel,
} from '@/utils/formatters';
import {
  ActionIcon,
  Badge,
  Button,
  Checkbox,
  Flex,
  Group,
  Menu,
  Table,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconAlertHexagon,
  IconArrowDown,
  IconArrowUp,
  IconDotsVertical,
  IconEye,
  IconPackageExport,
  IconPencil,
  IconTrash,
} from '@tabler/icons-react';
import { useState } from 'react';
import CreateBooking from './create/Create';
import { errorNotification, successNotification } from '@/helpers/notification';
import { DynamicModal } from '@/components/DynamicModal';
import { useAuth } from '@/components/AuthProvider';
import ReportIssueModal from '@/components/transactions/ReportIssueModal';
import ResolveIssueModal from '@/components/transactions/ResolveIssueModal';
import { hasPermission } from '@/utils/permission';
import { PermissionAdminModules } from '@/constants/permissions';
import Can from '@/components/Can';
import Load from './Load';
// import { useNavigate } from 'react-router';

function Parcels() {
  useDashboardSelector('parcel-management');
  const { currentUser, permissions } = useAuth();
  const { showParcelDetailsModal, viewClose, viewId, viewOpened } =
    useParcelDetailsModal();
  //
  const [opened, { open, close }] = useDisclosure(false);
  const [loadOpened, { open: loadOpen, close: loadClose }] = useDisclosure();
  const [deleteOpened, { open: deleteOpen, close: deleteClose }] =
    useDisclosure();
  const [reportOpened, { open: reportOpen, close: reportClose }] =
    useDisclosure();
  const [resolveOpened, { open: resolveOpen, close: resolveClose }] =
    useDisclosure();
  const [pickOpened, { open: pickOpen, close: pickClose }] = useDisclosure();
  //
  const [edit, setEdit] = useState('');
  const [deleteId, setDeleteId] = useState('');
  const [selectedParcels, setSelectedParcels] = useState<string[]>([]);
  const [reportId, setReportId] = useState({ id: '', trackingNumber: '' });
  const [resolveData, setResolveData] = useState<{
    id: string;
    status?: number;
    trackingNumber: string;
  }>({ id: '', status: undefined, trackingNumber: '' });
  const [pickupRef, setPickupRef] = useState('');

  //
  const [unassignedParams, setUnassignedParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$eq:3',
    'filter.origin_hub_id': `$eq:${currentUser?.hub?._id}`,
  });
  const [assignedParams, setAssignedParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$eq:4',
  });
  const [activeParams, setActiveParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$eq:5',
  });
  const [completedParams, setCompletedParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$lt:3',
  });
  const [issuesParams, setIssuesParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$gt:6',
  });
  const [arriveParams, setArriveParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$eq:6',
  });
  const {
    data: activeData,
    isLoading: activeLoading,
    refetch: activeRefetch,
  } = useGet('/admin/parcel', ['getActiveParcels'], activeParams);
  const {
    data: completedData,
    isLoading: completedLoading,
    refetch: completedRefetch,
  } = useGet('/admin/parcel', ['getCompletedParcels'], completedParams);
  const {
    data: unassignedData,
    isLoading: unassignedLoading,
    refetch: unassignedRefetch,
  } = useGet('/admin/parcel', ['getUnassignedParcels'], unassignedParams);
  const {
    data: assignedData,
    isLoading: assignedLoading,
    refetch: assignedRefetch,
  } = useGet('/admin/parcel', ['getAssignedParcels'], assignedParams);
  const {
    data: arriveData,
    isLoading: arriveLoading,
    refetch: arriveRefetch,
  } = useGet('/admin/parcel', ['getArriveParcels'], arriveParams);
  const {
    data: issueData,
    isLoading: issueLoading,
    refetch: issueRefetch,
  } = useGet('/admin/parcel', ['getIssueParcels'], issuesParams);

  const { mutate: deleteMutate, isPending: deletePending } = useDelete(
    `/admin/parcel/${deleteId}`,
  );
  const { mutate: pickupMutate, isPending: pickupPending } =
    usePatch(`/admin/parcel/pickup`);

  const Rows = ({ data, type }: { data: any; type?: string }) => (
    <Table.Tr key={data._id}>
      {type === 'unassigned' && (
        <Table.Td>
          <Checkbox
            label=""
            color="phBlue.9"
            checked={selectedParcels.includes(data._id)}
            onChange={() => {
              if (selectedParcels.includes(data._id)) {
                setSelectedParcels((prev) =>
                  prev.filter((id) => id !== data._id),
                );
              } else {
                setSelectedParcels((prev) => [...prev, data._id]);
              }
            }}
          />
        </Table.Td>
      )}
      {type !== 'unassigned' && <Table.Td>{data?.ref ?? 'N/A'}</Table.Td>}
      <Table.Td>{data?.tracking_number ?? 'N/A'}</Table.Td>
      <Table.Td>{data?.sender ?? ''}</Table.Td>
      <Table.Td>{data?.receiver ? data?.receiver : 'N/A'}</Table.Td>
      <Table.Td>{formatToPeso(data?.shipping?.total)}</Table.Td>
      {type !== 'unassigned' && (
        <Table.Td>{formatIsoDate(data?.created_at)}</Table.Td>
      )}
      {type === 'unassigned' && (
        <Table.Td>{data?.current_hub?.name ?? 'N/A'}</Table.Td>
      )}

      <Table.Td>{data?.origin_hub ?? 'N/A'}</Table.Td>
      <Table.Td>{data?.destination_hub ?? 'N/A'}</Table.Td>
      <Table.Td>{getDeliveryTypeLabel(data?.delivery_type ?? '')}</Table.Td>
      <Table.Td>
        {data?.status ? (
          <Badge color={getParcelStatus(data?.status).color}>
            <Flex align={'center'}>
              {getParcelStatus(data?.status).label}
              {currentUser?.hub?._id === data?.origin_hub_id ? (
                <IconArrowUp size={15} />
              ) : (
                <IconArrowDown size={15} />
              )}
            </Flex>
          </Badge>
        ) : (
          'N/A'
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
            <Menu.Label>Actions</Menu.Label>
            {data.status === 3 &&
              data?.current_hub?._id === data?.destination_hub_id &&
              data?.current_hub?._id === currentUser?.hub?._id && (
                <>
                  <Can I={PermissionAdminModules.parcel.PICKUP}>
                    <Menu.Item
                      leftSection={<IconPackageExport size={14} />}
                      color="green"
                      onClick={() => {
                        setPickupRef(data?.tracking_number);
                        pickOpen();
                      }}
                    >
                      Pick-up
                    </Menu.Item>
                  </Can>
                </>
              )}
            <Can I={PermissionAdminModules.parcel.DETAILS}>
              <Menu.Item
                leftSection={<IconEye size={14} />}
                onClick={() => {
                  showParcelDetailsModal(data._id);
                }}
              >
                View Details
              </Menu.Item>
            </Can>
            {type === 'unassigned' && (
              <>
                <Can I={PermissionAdminModules.parcel.UPDATE}>
                  <Menu.Item
                    leftSection={<IconPencil size={14} />}
                    onClick={() => {
                      setEdit(data?._id);
                      open();
                    }}
                  >
                    Edit
                  </Menu.Item>
                </Can>

                <Can I={PermissionAdminModules.parcel.DELETE}>
                  <>
                    <Menu.Label>Danger zone</Menu.Label>
                    <Menu.Item
                      color="red"
                      leftSection={<IconTrash size={14} />}
                      onClick={() => {
                        setDeleteId(data?._id);
                        deleteOpen();
                      }}
                    >
                      Delete
                    </Menu.Item>
                  </>
                </Can>
              </>
            )}
            <Can I={PermissionAdminModules.parcel.RESOLVE_ISSUE}>
              <Menu.Item
                leftSection={<IconAlertHexagon size={14} />}
                color="orange"
                onClick={() => {
                  setReportId({
                    id: data?._id,
                    trackingNumber: data?.tracking_number,
                  });
                  reportOpen();
                }}
              >
                Report Issue
              </Menu.Item>
            </Can>
            {[7, 8, 9].includes(data?.status) && (
              <>
                <Can I={PermissionAdminModules.parcel.RESOLVE_ISSUE}>
                  <Menu.Item
                    leftSection={<IconAlertHexagon size={14} />}
                    color="teal"
                    onClick={() => {
                      setResolveData({
                        id: data?._id,
                        status: data?.status,
                        trackingNumber: data?.tracking_number,
                      });
                      resolveOpen();
                    }}
                  >
                    Resolve Issue
                  </Menu.Item>
                </Can>
              </>
            )}
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  );

  const unassignedRows = unassignedData?.docs?.map(
    (val: any, index: number) => (
      <Rows data={val} key={index} type="unassigned" />
    ),
  );
  const assignedRows = assignedData?.docs?.map((val: any, index: number) => (
    <Rows data={val} key={index} />
  ));
  const activeRows = activeData?.docs?.map((val: any, index: number) => (
    <Rows data={val} key={index} />
  ));
  const arriveRows = arriveData?.docs?.map((val: any, index: number) => (
    <Rows data={val} key={index} />
  ));
  const issuesRows = issueData?.docs?.map((val: any, index: number) => (
    <Rows data={val} key={index} />
  ));
  const completedRows = completedData?.docs?.map((val: any, index: number) => (
    <Rows data={val} key={index} />
  ));

  const onLoadSuccess = () => {
    assignedRefetch();
    unassignedRefetch();
  };

  const handleColumnSort = (key: string, direction: 'asc' | 'desc') => {
    console.log(`Sorting by ${key} in ${direction} order`);
  };

  const tabConfig: TabConfig[] = [
    {
      label: 'In Hub',
      data: {
        docs: unassignedData?.docs || [],
        totalDocs: unassignedData?.totalDocs,
        pagingCounter: unassignedData?.pagingCounter,
        totalPages: unassignedData?.totalPages,
        page: unassignedData?.page,
      },
      loading: unassignedLoading,
      columns: [
        <Checkbox
          label=""
          color="phBlue.9"
          checked={selectedParcels.length > 0}
          indeterminate={
            selectedParcels.length < unassignedData?.docs?.length &&
            selectedParcels.length > 0
          }
          onChange={() => {
            if (selectedParcels.length > 0) {
              setSelectedParcels([]);
            } else {
              setSelectedParcels(
                unassignedData?.docs?.map((par: any) => par._id),
              );
            }
          }}
        />,
        {
          label: 'Tracking No.',
          key: 'trackingNo',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Sender',
          key: 'sender',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Receiver',
          key: 'receiver',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Total',
          key: 'total',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Current Hub',
          key: 'current',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Origin',
          key: 'origin',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Destination',
          key: 'destination',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Shipping Type',
          key: 'shippingType',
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
      ],
      onSearch: (value: any) => {
        setUnassignedParams((prev) => ({ ...prev, search: value, page: 1 }));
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
      onAddNew:
        currentUser?.super_user ||
        hasPermission({
          I: PermissionAdminModules.parcel.CREATE,
          permissions: permissions,
        })
          ? () => open()
          : undefined,
      emptyMessage: 'No unassigned parcels to display.',
      setParams: setUnassignedParams,
      params: unassignedParams,
      rows: unassignedRows,
      scrollable: true,
      minWidth: 1400,
      topElements: selectedParcels.length > 0 && (
        <Group justify="flex-end">
          <Button
            color="green"
            onClick={() => {
              loadOpen();
            }}
          >
            Assign
          </Button>
        </Group>
      ),
    },
    {
      label: 'Assigned',
      data: {
        docs: assignedData?.docs || [],
        totalDocs: assignedData?.totalDocs,
        pagingCounter: assignedData?.pagingCounter,
        totalPages: assignedData?.totalPages,
        page: assignedData?.page,
      },
      loading: assignedLoading,
      columns: [
        {
          label: 'Ref No.',
          key: 'refNo',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Tracking No.',
          key: 'trackingNo',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Sender',
          key: 'sender',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Receiver',
          key: 'receiver',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Total',
          key: 'total',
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
          label: 'Origin',
          key: 'origin',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Destination',
          key: 'destination',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Shipping Type',
          key: 'shippingType',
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
      ],
      onAddNew:
        currentUser?.super_user ||
        hasPermission({
          I: PermissionAdminModules.parcel.CREATE,
          permissions,
        })
          ? () => open()
          : undefined,
      onSearch: (value: any) => {
        setAssignedParams((prev) => ({ ...prev, search: value, page: 1 }));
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
      emptyMessage: 'No assigned parcels to display.',
      setParams: setAssignedParams,
      params: assignedParams,
      rows: assignedRows,
      scrollable: true,
      minWidth: 1400,
    },
    {
      label: 'In Transit',
      data: {
        docs: activeData?.docs || [],
        totalDocs: activeData?.totalDocs,
        pagingCounter: activeData?.pagingCounter,
        totalPages: activeData?.totalPages,
        page: activeData?.page,
      },
      loading: activeLoading,
      columns: [
        {
          label: 'Ref No.',
          key: 'refNo',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Tracking No.',
          key: 'trackingNo',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Sender',
          key: 'sender',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Receiver',
          key: 'receiver',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Total',
          key: 'total',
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
          label: 'Origin',
          key: 'origin',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Destination',
          key: 'destination',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Shipping Type',
          key: 'shippingType',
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
      ],
      onAddNew:
        currentUser?.super_user ||
        hasPermission({
          I: PermissionAdminModules.parcel.CREATE,
          permissions: permissions,
        })
          ? () => open()
          : undefined,
      onSearch: (value: any) => {
        setActiveParams((prev) => ({ ...prev, search: value, page: 1 }));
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
      emptyMessage: 'No parcels in transit to display.',
      setParams: setActiveParams,
      params: activeParams,
      rows: activeRows,
      scrollable: true,
      minWidth: 1400,
    },
    {
      label: 'Arrived',
      data: {
        docs: arriveData?.docs || [],
        totalDocs: arriveData?.totalDocs,
        pagingCounter: arriveData?.pagingCounter,
        totalPages: arriveData?.totalPages,
        page: arriveData?.page,
      },
      loading: arriveLoading,
      columns: [
        {
          label: 'Ref No.',
          key: 'refNo',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Tracking No.',
          key: 'trackingNo',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Sender',
          key: 'sender',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Receiver',
          key: 'receiver',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Total',
          key: 'total',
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
          label: 'Origin',
          key: 'origin',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Destination',
          key: 'destination',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Shipping Type',
          key: 'shippingType',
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
      ],
      onAddNew:
        currentUser?.super_user ||
        hasPermission({
          I: PermissionAdminModules.parcel.CREATE,
          permissions: permissions,
        })
          ? () => open()
          : undefined,
      onSearch: (value: any) => {
        setArriveParams((prev) => ({ ...prev, search: value, page: 1 }));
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
      emptyMessage: 'No arrived parcels to display.',
      setParams: setArriveParams,
      params: arriveParams,
      rows: arriveRows,
      scrollable: true,
      minWidth: 1400,
    },
    {
      label: 'Completed',
      data: {
        docs: completedData?.docs || [],
        totalDocs: completedData?.totalDocs,
        pagingCounter: completedData?.pagingCounter,
        totalPages: completedData?.totalPages,
        page: completedData?.page,
      },
      loading: completedLoading,
      columns: [
        {
          label: 'Ref No.',
          key: 'refNo',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Tracking No.',
          key: 'trackingNo',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Sender',
          key: 'sender',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Receiver',
          key: 'receiver',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Total',
          key: 'total',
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
          label: 'Origin',
          key: 'origin',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Destination',
          key: 'destination',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Shipping Type',
          key: 'shippingType',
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
      ],
      onAddNew:
        currentUser?.super_user ||
        hasPermission({
          I: PermissionAdminModules.parcel.CREATE,
          permissions: permissions,
        })
          ? () => open()
          : undefined,
      onSearch: (value: any) => {
        setCompletedParams((prev) => ({ ...prev, search: value, page: 1 }));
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
      emptyMessage: 'No completed parcels to display.',
      setParams: setCompletedParams,
      params: completedParams,
      rows: completedRows,
      scrollable: true,
      minWidth: 1400,
    },
    {
      label: 'Issues',
      data: {
        docs: issueData?.docs || [],
        totalDocs: issueData?.totalDocs,
        pagingCounter: issueData?.pagingCounter,
        totalPages: issueData?.totalPages,
        page: issueData?.page,
      },
      loading: issueLoading,
      columns: [
        {
          label: 'Ref No.',
          key: 'refNo',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Tracking No.',
          key: 'trackingNo',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Sender',
          key: 'sender',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Receiver',
          key: 'receiver',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Total',
          key: 'total',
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
          label: 'Origin',
          key: 'origin',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Destination',
          key: 'destination',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Shipping Type',
          key: 'shippingType',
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
      ],
      onAddNew:
        currentUser?.super_user ||
        hasPermission({
          I: PermissionAdminModules.parcel.CREATE,
          permissions: permissions,
        })
          ? () => open()
          : undefined,
      onSearch: (value: any) => {
        setIssuesParams((prev) => ({ ...prev, search: value, page: 1 }));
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
      emptyMessage: 'No parcels with issues to display.',
      setParams: setIssuesParams,
      params: issuesParams,
      rows: issuesRows,
      scrollable: true,
      minWidth: 1400,
    },
  ];
  return (
    <ContentWrapper>
      <DynamicTable tabsConfig={tabConfig} tabType="sidebar" />
      {viewOpened && (
        <ParcelDetailsModal
          close={() => {
            viewClose();
          }}
          opened={viewOpened}
          viewId={viewId ?? ''}
        />
      )}
      <CreateBooking
        edit={edit}
        refetch={unassignedRefetch}
        close={() => {
          setEdit('');
          close();
        }}
        opened={opened}
      />
      {deleteOpened && (
        <DynamicModal
          onClose={() => {
            setDeleteId('');
            deleteClose();
          }}
          opened={deleteOpened}
          title={`Are you sure you want to delete this parcel?`}
          type="warning"
          description="This cannot be undone."
          onCancel={() => {
            setDeleteId('');
            deleteClose();
          }}
          onProceed={() => {
            deleteMutate(
              {},
              {
                onSuccess: () => {
                  successNotification('Successfully deleted parcel.');
                  unassignedRefetch();
                  deleteClose();
                },
                onError: () => {
                  errorNotification(
                    'Something went wrong while deleting parcel. Please try again.',
                  );
                },
              },
            );
          }}
          proceedLoading={deletePending}
        />
      )}
      {loadOpened && (
        <Load
          refetch={unassignedRefetch}
          close={loadClose}
          opened={loadOpened}
          parcels={selectedParcels}
          onSuccess={onLoadSuccess}
        />
      )}
      {reportOpened && (
        <ReportIssueModal
          close={() => {
            setReportId({ id: '', trackingNumber: '' });
            reportClose();
          }}
          opened={reportOpened}
          id={reportId.id}
          trackingNumber={reportId.trackingNumber}
          refetch={() => {
            unassignedRefetch();
            assignedRefetch();
            activeRefetch();
            completedRefetch();
            arriveRefetch();
            issueRefetch();
          }}
        />
      )}
      {resolveOpened && (
        <ResolveIssueModal
          close={() => {
            setResolveData({ id: '', status: undefined, trackingNumber: '' });
            resolveClose();
          }}
          opened={resolveOpened}
          id={resolveData.id}
          status={resolveData.status ?? 7}
          trackingNumber={resolveData.trackingNumber}
          refetch={() => {
            unassignedRefetch();
            assignedRefetch();
            activeRefetch();
            completedRefetch();
            arriveRefetch();
            issueRefetch();
          }}
        />
      )}
      {pickOpened && (
        <DynamicModal
          onClose={() => {
            setPickupRef('');
            pickClose();
          }}
          opened={pickOpened}
          title={`Confirm pick-up (${pickupRef})`}
          type="info"
          description="Are you sure the customer has picked up this parcel?"
          onCancel={() => {
            setPickupRef('');
            pickClose();
          }}
          onProceed={() => {
            pickupMutate(
              { ref: pickupRef },
              {
                onSuccess: () => {
                  successNotification('Parcel updated successfully.');
                  unassignedRefetch();
                  pickClose();
                },
                onError: (e: any) => {
                  errorNotification(
                    `Something went wrong while updating parcel. ${e?.code ? e?.code : e?.message?.[0] ? e?.message?.[0] : ''}`,
                  );
                },
              },
            );
          }}
          proceedLoading={pickupPending}
        />
      )}
    </ContentWrapper>
  );
}

export default Parcels;
