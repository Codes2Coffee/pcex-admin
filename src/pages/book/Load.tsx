import BlueButton from '@/components/BlueButton';
import { errorNotification, successNotification } from '@/helpers/notification';
import { useGet, usePatch, usePost } from '@/hooks/react-query/react-query';
import {
  Button,
  Flex,
  Group,
  Modal,
  Radio,
  Select,
  SelectProps,
  Stack,
  Text,
  Textarea,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { QueryObserverResult, RefetchOptions } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

interface Props {
  close: () => void;
  opened: boolean;
  parcels?: string[];
  editId?: string;
  refetch: (
    options?: RefetchOptions,
  ) => Promise<QueryObserverResult<any, Error>>;
  onSuccess?: () => void;
}

function Load({
  close,
  opened,
  parcels = [],
  editId,
  refetch,
  onSuccess,
}: Props) {
  const [selected, setSelected] = useState('new');
  const [selectedTransport, setSelectedTransport] = useState('');
  const [params, setParams] = useState({
    limit: 10,
    search: '',
    'filter.status': '$gt:1',
  });
  const { data: hubData } = useGet('/admin/hub/select', ['getHubSelect']);
  const { data: vehicleData } = useGet('/admin/vehicle/select', [
    'getVehicleSelect',
  ]);
  const { mutate, isPending } = usePost('/admin/transport');
  const { mutate: update, isPending: updatePending } = usePatch(
    `/admin/transport/${editId}`,
  );
  const { data: transportDetails } = useGet(
    `admin/transport/${editId}`,
    ['getTransportDetails'],
    undefined,
    !!editId,
  );
  const { data: transportsData } = useGet(
    '/admin/transport',
    ['getTransports'],
    params,
  );
  const { mutate: load, isPending: loadLoading } = usePatch(
    `/admin/transport/${selectedTransport}/parcel`,
  );

  const renderTransportOption: SelectProps['renderOption'] = ({
    option,
    checked,
  }) => {
    const currentTransport = transportsData?.docs?.find(
      (val: any) => val._id === option.value,
    );
    return (
      <Flex
        bg={checked ? 'blue.1' : undefined}
        gap="md"
        align={'center'}
        p={'xs'}
        w={'100%'}
      >
        <Stack>
          <Text>{option.label}</Text>
          <Text c={'dimmed'} size="sm">
            {currentTransport?.origin_name} →{' '}
            {currentTransport?.destination_name}
          </Text>
        </Stack>
      </Flex>
    );
  };

  const form = useForm({
    initialValues: {
      origin: '',
      destination: '',
      description: '',
      vehicle: '',
      parcels: parcels ?? [],
    },
    validate: {
      origin: (value: string) => {
        if (!value) return 'Origin is required';
        return null;
      },
      destination: (value: string) => {
        if (!value) return 'Destination is required';
        return null;
      },
      vehicle: (value: string) => {
        if (!value) return 'Vehicle is required';
        return null;
      },
    },
  });
  useEffect(() => {
    if (editId && transportDetails) {
      const details = Array.isArray(transportDetails)
        ? transportDetails[0]
        : transportDetails;
      form.setFieldValue('description', details?.description ?? '');
      form.setFieldValue('destination', details?.destination?._id ?? '');
      form.setFieldValue('origin', details?.origin?._id ?? '');
      form.setFieldValue('parcels', details?.parcels ?? []);
      form.setFieldValue('vehicle', details?.vehicle ?? []);
    }
  }, [transportDetails, editId]);

  const handleSubmit = (values: any) => {
    const { vehicle, description } = values;
    if (editId) {
      update(
        { vehicle, description },
        {
          onSuccess: () => {
            successNotification('Successfully updated transport.');
            refetch();
            close();
            onSuccess?.();
          },
          onError: () => {
            errorNotification('Something went wrong while updating transport.');
          },
        },
      );
    } else {
      mutate(values, {
        onSuccess: () => {
          successNotification('Successfully created transport.');
          refetch();
          close();
          onSuccess?.();
        },
        onError: (e: any) => {
          if (e?.code === 'EQUAL_ORIGIN_DESTINATION') {
            errorNotification(`Origin and destination can't be the same.`);
          } else {
            errorNotification(
              `Something went wrong while creating transport. ${e?.code ? e?.code : (e?.message ?? '')}`,
            );
          }
        },
      });
    }
  };

  const handleSubmitExisting = () => {
    load(
      { parcel_ref: parcels },
      {
        onSuccess: () => {
          successNotification('Successfully created transport.');
          refetch();
          close();
          onSuccess?.();
        },
        onError: (e: any) => {
          if (e?.code === 'EQUAL_ORIGIN_DESTINATION') {
            errorNotification(`Origin and destination can't be the same.`);
          } else {
            errorNotification(
              `Something went wrong while creating transport. ${e?.code ?? ''}`,
            );
          }
        },
      },
    );
  };
  return (
    <Modal onClose={close} opened={opened}>
      <Radio.Group
        mb={'lg'}
        name="createTransport"
        label={
          <Text size="xl">
            {parcels.length > 0
              ? 'Assign Parcels'
              : editId
                ? 'Edit Transport'
                : 'Create Transport'}
          </Text>
        }
        description={
          parcels.length > 0
            ? 'Assign parcels to new or existing transport.'
            : 'You can scan parcels to add them in a transport.'
        }
        value={selected}
        onChange={setSelected}
      >
        {parcels.length > 0 && (
          <Group mt="xs">
            <Radio value="new" label="New" />
            <Radio value="existing" label="Existing" />
          </Group>
        )}
      </Radio.Group>

      {selected === 'new' ? (
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Select
            label="Select Origin"
            data={hubData?.map((hub: any) => ({
              label: hub?.name,
              value: hub?._id,
            }))}
            {...form.getInputProps('origin')}
            required
            disabled={editId ? true : false}
            allowDeselect={false}
            searchable
          />
          <Select
            label="Select Destination"
            data={hubData?.map((hub: any) => ({
              label: hub?.name,
              value: hub?._id,
            }))}
            mt={'md'}
            {...form.getInputProps('destination')}
            required
            disabled={editId ? true : false}
            allowDeselect={false}
            searchable
          />
          <Select
            label="Select Vehicle"
            data={vehicleData?.map((vehicle: any) => ({
              label: vehicle?.name,
              value: vehicle?._id,
            }))}
            mt={'md'}
            {...form.getInputProps('vehicle')}
            required
            allowDeselect={false}
            searchable
          />
          <Textarea
            label="Description"
            {...form.getInputProps('description')}
            mt={'md'}
          />
          <Flex
            w={'100%'}
            align={'center'}
            justify={'center'}
            gap={10}
            mt={'lg'}
          >
            <Button variant="light" onClick={close}>
              Cancel
            </Button>
            <BlueButton
              type="submit"
              loading={isPending || updatePending}
              disabled={isPending || updatePending}
            >
              {editId ? 'Update' : 'Create'}
            </BlueButton>
          </Flex>
        </form>
      ) : (
        <>
          <Select
            label="Select Transport"
            data={transportsData?.docs?.map((val: any) => ({
              label: val?.ref,
              value: val?._id,
            }))}
            renderOption={renderTransportOption}
            searchable
            allowDeselect={false}
            onSearchChange={(value: any) => {
              setParams((prev) => ({ ...prev, search: value }));
            }}
            value={selectedTransport}
            onChange={(val) => setSelectedTransport(val ?? '')}
          />
          <Group align="center" justify="center" mt={'xl'}>
            <BlueButton
              disabled={loadLoading || !selectedTransport}
              loading={loadLoading}
              onClick={handleSubmitExisting}
            >
              Assign
            </BlueButton>
          </Group>
        </>
      )}
    </Modal>
  );
}

export default Load;
