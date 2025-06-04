import BlueButton from '@/components/BlueButton';
import { errorNotification, successNotification } from '@/helpers/notification';
import { usePost } from '@/hooks/react-query/react-query';
import { Group, Modal, Text, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';

interface Props {
  onClose: () => void;
  opened: boolean;
  id?: string;
  refetch: () => void;
}

function CreateType({ onClose, opened, id, refetch }: Props) {
  const { mutate, isPending } = usePost('/admin/vehicle/type');
  const form = useForm({
    initialValues: {
      name: '',
    },
  });
  const handleSubmit = (values: any) => {
    console.log(values);
    mutate(values, {
      onSuccess: () => {
        successNotification('Successfully created vehicle type.');
        onClose();
        refetch();
      },
      onError: (e: any) => {
        errorNotification(
          `Something went wrong while creating vehicle type. ${e?.code ? e?.code : e?.message?.[0] ? e?.message?.[0] : ''}`,
        );
      },
    });
  };

  return (
    <Modal
      onClose={onClose}
      opened={opened}
      title={
        <Text size="lg" fw={600} c={'phBlue.9'}>
          {id ? 'Edit' : 'Create'} Vehicle Type
        </Text>
      }
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <TextInput
          required
          label={'Label'}
          {...form.getInputProps('name')}
          placeholder="Enter type label"
        />
        <Group justify="flex-end">
          <BlueButton
            mt={'md'}
            type="submit"
            loading={isPending}
            disabled={isPending}
          >
            Submit
          </BlueButton>
        </Group>
      </form>
    </Modal>
  );
}

export default CreateType;
