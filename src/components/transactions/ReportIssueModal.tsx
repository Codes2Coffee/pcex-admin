import { useGet, usePatch } from '@/hooks/react-query/react-query';
import { PARCEL_ISSUE_TYPE } from '@/utils/package';
import {
  Button,
  Flex,
  Group,
  LoadingOverlay,
  Modal,
  Select,
  SelectProps,
  Stack,
  Text,
  Textarea,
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
}

function ReportIssueModal({
  close,
  opened,
  id,
  trackingNumber,
  refetch,
}: Props) {
  const [params, setParams] = useState({ search: '', limit: 50, page: 1 });
  const { mutate, isPending } = usePatch(`/admin/parcel/${id}/issue`);
  const {
    data: hubsData,
    isLoading,
    isRefetching,
  } = useGet('/admin/hub/select', ['getHubs']);
  const {
    data: transportData,
    isLoading: transportLoading,
    isRefetching: transportRefetching,
  } = useGet('/admin/transport', ['getTransports'], params);
  const form = useForm({
    initialValues: {
      type: '',
      location: '',
      location_id: '',
      note: '',
    },
  });

  const renderHubOption: SelectProps['renderOption'] = ({
    option,
    checked,
  }) => {
    const currentHub = hubsData?.find((val: any) => val._id === option.value);
    return (
      <Flex
        bg={checked ? 'blue.1' : undefined}
        gap="md"
        align={'center'}
        p={'xs'}
        w={'100%'}
      >
        <Stack gap={'xs'}>
          <Text>{option.label}</Text>
          {currentHub?.address && (
            <Text c={'dimmed'} size="sm">
              {currentHub?.address}
            </Text>
          )}
        </Stack>
      </Flex>
    );
  };
  const renderTransportOption: SelectProps['renderOption'] = ({
    option,
    checked,
  }) => {
    const currentTransport = transportData?.docs?.find(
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

  const issueSelect = [
    {
      label: 'Damaged',
      value: PARCEL_ISSUE_TYPE.damaged.toString(),
    },
    {
      label: 'Missing',
      value: PARCEL_ISSUE_TYPE.missing.toString(),
    },
    {
      label: 'Mismatch',
      value: PARCEL_ISSUE_TYPE.mismatched.toString(),
    },
  ];

  const handleSubmit = (values: any) => {
    const { type, location, ...newValues } = values;
    newValues.location = +location;
    newValues.type = +type;
    mutate(newValues, {
      onSuccess: () => {
        successNotification('Report submitted successfully.');
        close();
        refetch();
      },
      onError: () => {
        errorNotification('Something went wrong while submitting report.');
      },
    });
  };
  return (
    <Modal
      onClose={close}
      opened={opened}
      title={<Text fw={600}>{`Report an issue (${trackingNumber})`}</Text>}
    >
      {/*  */}
      <LoadingOverlay
        visible={
          isLoading || isRefetching || transportLoading || transportRefetching
        }
        zIndex={1000}
        overlayProps={{ radius: 'sm', blur: 2 }}
      />
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap={'md'}>
          <Select
            label="Select Issue Type"
            data={issueSelect}
            {...form.getInputProps('type')}
            required
            allowDeselect={false}
            searchable
          />
          <Select
            label="Location Type"
            data={[
              {
                label: 'Hub',
                value: '0',
              },
              {
                label: 'Transport',
                value: '1',
              },
            ]}
            {...form.getInputProps('location')}
            required
            allowDeselect={false}
            searchable
          />
          {form.values.location === '0' ? (
            <>
              <Select
                label="Select Hub"
                searchable
                renderOption={renderHubOption}
                data={
                  hubsData
                    ? hubsData.map((val: any) => ({
                        value: val?._id,
                        label: val?.name,
                      }))
                    : []
                }
                {...form.getInputProps('location_id')}
                required
                allowDeselect={false}
              />
            </>
          ) : (
            <>
              <Select
                label="Select Transport"
                searchable
                allowDeselect={false}
                required
                onSearchChange={(value) => {
                  setParams((prev) => ({ ...prev, search: value }));
                }}
                data={
                  transportData
                    ? transportData.docs?.map((val: any) => ({
                        value: val?._id,
                        label: val?.ref,
                      }))
                    : []
                }
                renderOption={renderTransportOption}
                {...form.getInputProps('location_id')}
              />
            </>
          )}
          <Textarea label="Remarks" {...form.getInputProps('note')} />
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
          <BlueButton type="submit" loading={isPending} disabled={isPending}>
            Submit
          </BlueButton>
        </Group>
      </form>
    </Modal>
  );
}

export default ReportIssueModal;
