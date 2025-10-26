import ContentWrapper from '@/components/ContentWrapper';
import { DynamicModal } from '@/components/DynamicModal';
import DynamicTable, { TabConfig } from '@/components/DynamicTable';
import { errorNotification, successNotification } from '@/helpers/notification';
import { useDelete, useGet, usePatch } from '@/hooks/react-query/react-query';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { formatIsoDate } from '@/utils/formatters';
import { ActionIcon, Badge, Menu, Table } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconCheck,
  IconDotsVertical,
  IconFileDescription,
  IconPackageImport,
  IconPencil,
  IconSend2,
  IconTrash,
} from '@tabler/icons-react';
import { useState } from 'react';
import { getDeliveryStatus } from '@/utils';
import Load from '../book/Load';
import ListModal from '@/components/deliveries/ListModal';
import ReceiveModal from '@/components/deliveries/ReceiveModal';
import { useAuth } from '@/components/AuthProvider';
import { hasPermission } from '@/utils/permission';
import { PermissionAdminModules } from '@/constants/permissions';
import Can from '@/components/Can';

function TransportManifest() {
  useDashboardSelector('transport-manifest');
  const { currentUser, permissions } = useAuth();
  const [loadOpened, { open: loadOpen, close: loadClose }] = useDisclosure();
  const [pendingParams, setPendingParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$eq:2',
  });
  const [activeParams, setActiveParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$eq:3',
  });
  const [receivedParams, setReceivedParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$eq:4',
  });
  const [completeParams, setCompleteParams] = useState({
    search: '',
    limit: '',
    page: 1,
    'filter.status': '$lt:2',
  });
  const [deleteId, setDeleteId] = useState('');
  const [viewId, setViewId] = useState('');
  const [editId, setEditId] = useState('');
  const [dispatchRef, setDispatchRef] = useState('');
  const [receiveRef, setReceiveRef] = useState('');
  const [completeRef, setCompleteRef] = useState({ ref: '', id: '' });
  const [deleteOpened, { open: deleteOpen, close: deleteClose }] =
    useDisclosure();
  const [viewOpened, { open: viewOpen, close: viewClose }] = useDisclosure();

  const {
    data: pendingData,
    isLoading: pendingLoading,
    refetch: pendingRefetch,
  } = useGet('/admin/transport', ['getPendingTransports'], pendingParams);
  const {
    data: activeData,
    isLoading: activeLoading,
    refetch: activeRefetch,
  } = useGet('/admin/transport', ['getActiveTransports'], activeParams);
  const {
    data: receivedData,
    isLoading: receivedLoading,
    refetch: receivedRefetch,
  } = useGet('/admin/transport', ['getReceivedTransports'], receivedParams);
  const {
    data: completedData,
    isLoading: completedLoading,
    refetch: completedRefetch,
  } = useGet('/admin/transport', ['getCompletedTransports'], completeParams);

  const { mutate, isPending } = useDelete(`/admin/transport/${deleteId}`);

  const { mutate: dispatch, isPending: dispatchPending } = usePatch(
    '/admin/transport/dispatch',
  );
  const { mutate: receive, isPending: receivePending } = usePatch(
    '/admin/transport/receive',
  );

  const [dispatchOpened, { open: dispatchOpen, close: dispatchClose }] =
    useDisclosure();
  const [receiveOpened, { open: receiveOpen, close: receiveClose }] =
    useDisclosure();
  const [completeOpened, { open: completeOpen, close: completeClose }] =
    useDisclosure();

  const Row = ({ data, type }: any) => (
    <Table.Tr key={data?._id}>
      <Table.Td>{data?.ref}</Table.Td>
      <Table.Td>{data?.driver ?? 'N/A'}</Table.Td>
      <Table.Td>{data?.origin_name ?? ''}</Table.Td>
      <Table.Td>{data?.destination_name ?? ''}</Table.Td>
      <Table.Td>{data?.vehicle_name ?? 'N/A'}</Table.Td>
      <Table.Td>
        {data?.created_at ? formatIsoDate(data?.created_at) : 'N/A'}
      </Table.Td>
      <Table.Td>
        {data?.status ? (
          <Badge color={getDeliveryStatus(data.status).color}>
            {getDeliveryStatus(data.status).label}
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
            {type === 'pending' && (
              <>
                <Can I={PermissionAdminModules.transport.DISPATCH}>
                  <Menu.Item
                    leftSection={<IconSend2 size={14} />}
                    disabled={dispatchPending}
                    color="teal"
                    onClick={() => {
                      setDispatchRef(data?.ref);
                      dispatchOpen();
                    }}
                  >
                    Dispatch
                  </Menu.Item>
                </Can>
              </>
            )}
            <Can I={PermissionAdminModules.transport.DETAILS}>
              <Menu.Item
                leftSection={<IconFileDescription size={14} />}
                onClick={() => {
                  setViewId(data?._id);
                  viewOpen();
                }}
              >
                View Manifest
              </Menu.Item>
            </Can>
            {type === 'pending' && (
              <>
                <Can I={PermissionAdminModules.transport.UPDATE}>
                  <Menu.Item
                    leftSection={<IconPencil size={14} />}
                    onClick={() => {
                      setEditId(data?._id);
                      loadOpen();
                    }}
                  >
                    Edit
                  </Menu.Item>
                </Can>
              </>
            )}
            {type === 'active' && (
              <>
                <Can I={PermissionAdminModules.transport.RECEIVE}>
                  <Menu.Item
                    color="purple"
                    leftSection={<IconPackageImport size={14} />}
                    onClick={() => {
                      setReceiveRef(data?.ref);
                      receiveOpen();
                    }}
                  >
                    Receive
                  </Menu.Item>
                </Can>
              </>
            )}
            {type === 'received' && (
              <>
                <Can I={PermissionAdminModules.transport.COMPLETE}>
                  <Menu.Item
                    leftSection={<IconCheck size={14} />}
                    color="green"
                    onClick={() => {
                      setCompleteRef({ ref: data?.ref, id: data?._id });
                      completeOpen();
                    }}
                  >
                    Complete
                  </Menu.Item>
                </Can>
              </>
            )}

            {type === 'pending' && (
              <>
                <Can I={PermissionAdminModules.transport.DELETE}>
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
                </Can>
              </>
            )}
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  );

  const pendingRows = pendingData?.docs?.map((val: any, index: any) => (
    <Row data={val} type="pending" key={index} />
  ));
  const activeRows = activeData?.docs?.map((val: any, index: any) => (
    <Row data={val} type="active" key={index} />
  ));
  const receivedRows = receivedData?.docs?.map((val: any, index: any) => (
    <Row data={val} type="received" key={index} />
  ));
  const completedRows = completedData?.docs?.map((val: any, index: any) => (
    <Row data={val} type="completed" key={index} />
  ));

  const handleColumnSort = (key: string, direction: 'asc' | 'desc') => {
    console.log(`Sorting by ${key} in ${direction} order`);
  };

  const columnData = [
    {
      label: 'Ref No.',
      key: 'refNo',
      sortable: true,
      onSort: handleColumnSort,
    },
    {
      label: 'Driver',
      key: 'driver',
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
      label: 'Vehicle',
      key: 'vehicle',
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
      label: 'Status',
      key: 'status',
      sortable: true,
      onSort: handleColumnSort,
    },
    'Action',
  ];

  const tabConfig: TabConfig[] = [
    {
      label: 'Pending',
      data: {
        docs: pendingData?.docs || [],
        totalDocs: pendingData?.totalDocs,
        pagingCounter: pendingData?.pagingCounter,
        totalPages: pendingData?.totalPages,
        page: pendingData?.page,
      },
      loading: pendingLoading,
      columns: columnData,
      onSearch: (value: any) => {
        setPendingParams((prev) => ({ ...prev, search: value, page: 1 }));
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
          I: PermissionAdminModules.transport.CREATE,
          permissions: permissions,
        })
          ? () => {
              loadOpen();
            }
          : undefined,
      emptyMessage: 'No Transport Manifest to display.',
      setParams: setPendingParams,
      params: pendingParams,
      rows: pendingRows,
      scrollable: true,
    },
    {
      label: 'Active',
      data: {
        docs: activeData?.docs || [],
        totalDocs: activeData?.totalDocs,
        pagingCounter: activeData?.pagingCounter,
        totalPages: activeData?.totalPages,
        page: activeData?.page,
      },
      loading: activeLoading,
      columns: columnData,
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
      onAddNew:
        currentUser?.super_user ||
        hasPermission({
          I: PermissionAdminModules.transport.CREATE,
          permissions: permissions,
        })
          ? () => {
              loadOpen();
            }
          : undefined,
      emptyMessage: 'No Transport Manifest to display.',
      setParams: setActiveParams,
      params: activeParams,
      rows: activeRows,
      scrollable: true,
    },
    {
      label: 'Received',
      data: {
        docs: receivedData?.docs || [],
        totalDocs: receivedData?.totalDocs,
        pagingCounter: receivedData?.pagingCounter,
        totalPages: receivedData?.totalPages,
        page: receivedData?.page,
      },
      loading: receivedLoading,
      columns: columnData,
      onSearch: (value: any) => {
        setReceivedParams((prev) => ({ ...prev, search: value, page: 1 }));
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
          I: PermissionAdminModules.transport.CREATE,
          permissions: permissions,
        })
          ? () => {
              loadOpen();
            }
          : undefined,
      emptyMessage: 'No Transport Manifest to display.',
      setParams: setReceivedParams,
      params: receivedParams,
      rows: receivedRows,
      scrollable: true,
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
      columns: columnData,
      onSearch: (value: any) => {
        setCompleteParams((prev) => ({ ...prev, search: value, page: 1 }));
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
          I: PermissionAdminModules.transport.CREATE,
          permissions: permissions,
        })
          ? () => {
              loadOpen();
            }
          : undefined,
      emptyMessage: 'No Transport Manifest to display.',
      setParams: setCompleteParams,
      params: completeParams,
      rows: completedRows,
      scrollable: true,
    },
  ];
  return (
    <>
      <ContentWrapper>
        <DynamicTable tabsConfig={tabConfig} tabType="segmented" />
      </ContentWrapper>
      {deleteOpened && (
        <DynamicModal
          onClose={() => {
            setDeleteId('');
            deleteClose();
          }}
          opened={deleteOpened}
          title={`Are you sure you want to delete this transport manifest?`}
          type="warning"
          description="This cannot be undone."
          onCancel={() => {
            setDeleteId('');
            deleteClose();
          }}
          onProceed={() => {
            mutate(
              {},
              {
                onSuccess: () => {
                  successNotification(
                    'Successfully deleted transport manifest.',
                  );
                  pendingRefetch();
                  deleteClose();
                },
                onError: (e: any) => {
                  errorNotification(
                    `Something went wrong while deleting transport manifest. Please try again. ${e?.code ?? ''}`,
                  );
                },
              },
            );
          }}
          proceedLoading={isPending}
        />
      )}
      {viewOpened && (
        <ListModal
          close={() => {
            setViewId('');
            viewClose();
          }}
          id={viewId}
          opened={viewOpened}
        />
      )}
      {dispatchOpened && (
        <DynamicModal
          onClose={() => {
            setDispatchRef('');
            dispatchClose();
          }}
          opened={dispatchOpened}
          title={`Dispatch for transport?`}
          type="info"
          description="You are about to dispatch this shipment for transport. Please ensure all packages are correctly assigned and scanned before proceeding."
          onCancel={() => {
            setDispatchRef('');
            dispatchClose();
          }}
          onProceed={() => {
            dispatch(
              { ref: dispatchRef },
              {
                onSuccess: () => {
                  successNotification(
                    'Transport manifest dispatched successfully.',
                  );
                  setDispatchRef('');
                  dispatchClose();
                  pendingRefetch();
                  activeRefetch();
                },
                onError: (e: any) => {
                  errorNotification(`Dispatch failed. ${e?.code ?? ''}`);
                },
              },
            );
          }}
          proceedLoading={dispatchPending}
        />
      )}
      {receiveOpened && (
        <DynamicModal
          onClose={() => {
            setReceiveRef('');
            receiveClose();
          }}
          opened={receiveOpened}
          title={`Receive transport manifest?`}
          type="info"
          description="You are about to receive this transport manifest."
          onCancel={() => {
            setReceiveRef('');
            receiveClose();
          }}
          onProceed={() => {
            receive(
              { ref: receiveRef },
              {
                onSuccess: () => {
                  successNotification(
                    'Transport manifest received successfully.',
                  );
                  setReceiveRef('');
                  receiveClose();
                  activeRefetch();
                  receivedRefetch();
                  completedRefetch();
                },
                onError: (e: any) => {
                  errorNotification(`Receive failed. ${e?.code ?? ''}`);
                },
              },
            );
          }}
          proceedLoading={receivePending}
        />
      )}
      {loadOpened && (
        <Load
          refetch={pendingRefetch}
          close={() => {
            setEditId('');
            loadClose();
          }}
          opened={loadOpened}
          editId={editId}
        />
      )}

      {completeOpened && (
        <ReceiveModal
          close={() => {
            setCompleteRef({ ref: '', id: '' });
            completeClose();
          }}
          transportRef={completeRef.ref}
          id={completeRef.id}
          opened={completeOpened}
          completedRefetch={completedRefetch}
          receivedRefetch={receivedRefetch}
        />
      )}
    </>
  );
}

export default TransportManifest;
