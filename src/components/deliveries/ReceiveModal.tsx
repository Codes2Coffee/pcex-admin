import BlueButton from '@/components/BlueButton';
import { useGet, usePatch } from '@/hooks/react-query/react-query';
import {
  Button,
  Group,
  Modal,
  Text,
  //   Textarea,
  Checkbox,
  Stack,
  Divider,
  MultiSelect,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useMemo, useState } from 'react';
import { notifications } from '@mantine/notifications';
import { IconCheck, IconX } from '@tabler/icons-react';

interface Props {
  opened: boolean;
  close: () => void;
  transportRef: string;
  id: string;
  completedRefetch: () => void;
  receivedRefetch: () => void;
}

interface FormValues {
  transport_ref: string;
  damaged: string[];
  missing: string[];
  mismatched: string[];
  notes: string;
}

function ReceiveModal({
  close,
  transportRef,
  opened,
  id,
  completedRefetch,
  receivedRefetch,
}: Props) {
  const [hasIssues, setHasIssues] = useState(false);
  const { data } = useGet(
    `/admin/transport/${id}/parcel`,
    ['getParcelByTransport'],
    undefined,
    !!id,
  );

  const { mutate: complete, isPending: completePending } = usePatch(
    '/admin/transport/completed',
    {
      onSuccess: () => {
        notifications.show({
          title: 'Success',
          message: 'Delivery received successfully',
          color: 'green',
          icon: <IconCheck />,
        });
        close();
        form.reset();
        setHasIssues(false);
        completedRefetch();
        receivedRefetch();
      },
      onError: () => {
        notifications.show({
          title: 'Error',
          message: 'Failed to receive delivery',
          color: 'red',
          icon: <IconX />,
        });
      },
    },
  );

  const parcelOptions = useMemo(() => {
    return (
      data?.map((parcel: any) => ({
        label: parcel.tracking_number,
        value: parcel._id,
      })) || []
    );
  }, [data]);

  const form = useForm<FormValues>({
    initialValues: {
      transport_ref: transportRef,
      damaged: [],
      missing: [],
      mismatched: [],
      notes: '',
    },

    validate: {
      damaged: (value) =>
        hasIssues && value.some((item) => item.trim() === '')
          ? 'Please fill all damaged item descriptions or remove empty fields'
          : null,
      missing: (value) =>
        hasIssues && value.some((item) => item.trim() === '')
          ? 'Please fill all missing item descriptions or remove empty fields'
          : null,
      mismatched: (value) =>
        hasIssues && value.some((item) => item.trim() === '')
          ? 'Please fill all mismatched item descriptions or remove empty fields'
          : null,
    },

    validateInputOnBlur: true,
  });

  const handleSubmit = (values: FormValues) => {
    const payload: Record<string, any> = { transport_ref: transportRef };

    if (hasIssues) {
      const issues = {
        damaged: values.damaged.filter((item) => item.trim() !== ''),
        missing: values.missing.filter((item) => item.trim() !== ''),
        mismatched: values.mismatched.filter((item) => item.trim() !== ''),
      };

      Object.entries(issues).forEach(([key, value]) => {
        if ((value as string[]).length > 0) {
          payload[key] = value;
        }
      });
    }

    complete(payload);
  };

  return (
    <Modal
      onClose={() => {
        close();
        form.reset();
        setHasIssues(false);
      }}
      opened={opened}
      title={<Text fw={600}>Receive Delivery ({transportRef})</Text>}
      size={'lg'}
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <Text size="sm">
            Please confirm the delivery and report any issues below.
          </Text>

          <Checkbox
            label="Report issues with this delivery"
            checked={hasIssues}
            onChange={(e) => setHasIssues(e.currentTarget.checked)}
          />

          {hasIssues && (
            <>
              <Divider my="sm" />
              <MultiSelect
                searchable
                label="Damaged Items"
                description="Add Damaged Items"
                placeholder="Select Parcels"
                data={parcelOptions}
                {...form.getInputProps('damaged')}
              />

              <MultiSelect
                searchable
                label="Missing Items"
                description="Add Missing Items"
                placeholder="Select Parcels"
                data={parcelOptions}
                {...form.getInputProps('missing')}
              />

              <MultiSelect
                searchable
                label="Mismtached Items"
                description="Add Mismtached Items"
                placeholder="Select Parcels"
                data={parcelOptions}
                {...form.getInputProps('mismatched')}
              />

              {/* <Textarea
                label="Additional Notes"
                placeholder="Any other comments about the delivery"
                {...form.getInputProps('notes')}
              /> */}
            </>
          )}
        </Stack>

        <Group justify="flex-end" mt="xl">
          <Button
            variant="light"
            color="gray"
            onClick={() => {
              close();
              form.reset();
              setHasIssues(false);
            }}
          >
            Cancel
          </Button>
          <BlueButton
            type="submit"
            loading={completePending}
            disabled={completePending}
          >
            Confirm Receipt
          </BlueButton>
        </Group>
      </form>
    </Modal>
  );
}

export default ReceiveModal;
