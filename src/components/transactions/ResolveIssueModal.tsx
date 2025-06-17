import { useGet, usePatch } from '@/hooks/react-query/react-query';
import { getParcelStatus } from '@/utils';
import {
  Button,
  Group,
  LoadingOverlay,
  Modal,
  Select,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useState } from 'react';
import BlueButton from '../BlueButton';
import { errorNotification, successNotification } from '@/helpers/notification';
interface Props {
  close: () => void;
  opened: boolean;
  id: string;
  trackingNumber: string;
  refetch: () => void;
  status: number;
}

function ResolveIssueModal({
  close,
  id,
  opened,
  refetch,
  trackingNumber,
  status,
}: Props) {
  const [resolveType, setResolveType] = useState('Resolve');
  const { mutate: found, isPending: foundPending } = usePatch(
    `/admin/parcel/found-missing/${id}`,
  );
  const { mutate: resolve, isPending: resolvePending } = usePatch(
    `/admin/parcel/resolve-issue/${id}`,
  );
  const {
    data: hubsData,
    isLoading,
    isRefetching,
  } = useGet('/admin/hub/select', ['getHubs']);
  const form = useForm({
    initialValues: {
      amount: '',
      current_hub: '',
      description: '',
    },
  });

  const handleSubmit = (values: any) => {
    console.log(values);
    const { amount, current_hub, description } = values;
    const formattedAmount = parseFloat(amount);
    if (resolveType === 'Found') {
      found(
        { current_hub, description },
        {
          onSuccess: () => {
            successNotification('Successfully resolved issue.');
            refetch();
            close();
          },
          onError: () => {
            errorNotification(
              'Something went wrong while resolving the issue.',
            );
          },
        },
      );
    } else {
      resolve(
        { amount: formattedAmount, description },
        {
          onSuccess: () => {
            successNotification('Successfully resolved issue.');
            refetch();
            close();
          },
          onError: () => {
            errorNotification(
              'Something went wrong while resolving the issue.',
            );
          },
        },
      );
    }
  };
  return (
    <Modal
      onClose={close}
      opened={opened}
      title={
        <Title fw={600} order={6}>
          Resolve{' '}
          <Text c={getParcelStatus(status).color} inherit>
            {getParcelStatus(status).label}
          </Text>{' '}
          parcel {`(${trackingNumber})`}
        </Title>
      }
    >
      <LoadingOverlay
        visible={isLoading || isRefetching}
        zIndex={1000}
        overlayProps={{ radius: 'sm', blur: 2 }}
      />
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap={'lg'}>
          {[8, 9].includes(status) && (
            <Select
              label="Select Resolution"
              data={['Resolve', 'Found']}
              value={resolveType}
              onChange={(e) => setResolveType(e ?? '')}
              required
              allowDeselect={false}
            />
          )}
          {resolveType === 'Resolve' ? (
            <TextInput
              type="number"
              label="Amount"
              leftSection="₱"
              {...form.getInputProps('amount')}
              required
            />
          ) : (
            <Select
              label={'Current Hub (Where the parcel was found)'}
              data={
                hubsData
                  ? hubsData.map((val: any) => ({
                      value: val?._id,
                      label: val?.name,
                    }))
                  : []
              }
              {...form.getInputProps('current_hub')}
              required
              allowDeselect={false}
              searchable
            />
          )}
          <Textarea
            label="Description"
            required
            {...form.getInputProps('description')}
          />
        </Stack>
        <Group justify="flex-end" mt="xl">
          <Button
            variant="light"
            color="gray"
            onClick={() => {
              close();
              form.reset();
            }}
          >
            Cancel
          </Button>
          <BlueButton
            type="submit"
            loading={resolvePending || foundPending}
            disabled={resolvePending || foundPending}
          >
            Resolve
          </BlueButton>
        </Group>
      </form>
    </Modal>
  );
}

export default ResolveIssueModal;
