import BlueButton from '@/components/BlueButton';
import { errorNotification, successNotification } from '@/helpers/notification';
import {
  useGet,
  useMultiPatch,
  usePatch,
  usePost,
} from '@/hooks/react-query/react-query';
import {
  Button,
  Flex,
  Group,
  Modal,
  Radio,
  Select,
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
}

function Load({ close, opened, parcels = [], editId, refetch }: Props) {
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
    ``,
    ['getTransportDetails'],
    undefined,
    !!editId,
  );
  const { data: transportsData } = useGet(
    '/admin/transport',
    ['getTransports'],
    params,
  );
  const mutation = useMultiPatch({
    onSuccess: () => {
      successNotification('Parcel(s) Assigned Successfully');
    },
    onError: (error) => {
      errorNotification(
        `Something went wrong while assigning parcel(s). ${(error as any)?.code ?? ''}`,
      );
    },
  });
  const form = useForm({
    initialValues: {
      origin: '',
      destination: '',
      description: '',
      vehicle: '',
      parcels: parcels ?? [],
    },
    validate: {
      origin: (value) => {
        if (!value) return 'Origin is required';
        return null;
      },
      destination: (value) => {
        if (!value) return 'Destination is required';
        return null;
      },
      vehicle: (value) => {
        if (!value) return 'Vehicle is required';
        return null;
      },
      parcels: (value) => {
        if (!value || value.length === 0)
          return 'At least one parcel is required';
        return null;
      },
    },
  });
  console.log('details: ', transportDetails);
  useEffect(() => {}, [transportDetails, editId]);

  const handleSubmit = (values: any) => {
    if (editId) {
      update(values, {
        onSuccess: () => {
          successNotification('Successfully updated transport.');
          refetch();
          close();
        },
        onError: () => {
          errorNotification('Something went wrong while updating transport.');
        },
      });
    } else {
      mutate(values, {
        onSuccess: () => {
          successNotification('Successfully created transport.');
          refetch();
          close();
        },
        onError: () => {
          errorNotification('Something went wrong while creating transport.');
        },
      });
    }
  };

  const handleSubmitExisting = () => {
    const assignValues = parcels.map((val) => ({
      path: `/admin/transport/${selectedTransport}/parcel`,
      data: { parcel_ref: val },
    }));
    mutation.mutate(assignValues);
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
        <form
          onSubmit={(event) =>
            form.onSubmit(() => handleSubmit(form.values))(event)
          }
        >
          <Select
            label="Select Origin"
            data={hubData?.map((hub: any) => ({
              label: hub?.name,
              value: hub?._id,
            }))}
            {...form.getInputProps('origin')}
            required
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
              Create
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
            searchable
            onSearchChange={(value) => {
              console.log(value);
              setParams((prev) => ({ ...prev, search: value }));
            }}
            value={selectedTransport}
            onChange={(val) => setSelectedTransport(val ?? '')}
          />
          <Group align="center" justify="center" mt={'xl'}>
            <BlueButton
              disabled={mutation.isPending || !selectedTransport}
              loading={mutation.isPending}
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
