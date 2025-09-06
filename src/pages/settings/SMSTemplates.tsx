import { usePatch } from '@/hooks/react-query/react-query';
import {
  Stack,
  Text,
  Textarea,
  Button,
  Card,
  Grid,
  Group,
  LoadingOverlay,
  Box,
} from '@mantine/core';
import { useEffect } from 'react';
import { useForm } from '@mantine/form';
import { errorNotification, successNotification } from '@/helpers/notification';
import { IconDeviceFloppy } from '@tabler/icons-react';

interface SMSTemplateForm {
  sms_template_parcel_for_pickup: string;
  sms_template_parcel_otw_to_destination_hub: string;
  sms_template_parcel_created: string;
}

function SMSTemplates({ settingsData }: { settingsData?: any }) {
  const { mutate, isPending } = usePatch('/admin/settings/sms/template');

  const form = useForm<SMSTemplateForm>({
    initialValues: {
      sms_template_parcel_for_pickup: '',
      sms_template_parcel_otw_to_destination_hub: '',
      sms_template_parcel_created: '',
    },
  });

  // Update form only when settingsData is initially loaded
  useEffect(() => {
    if (settingsData) {
      form.setValues({
        sms_template_parcel_for_pickup:
          settingsData.sms_template_parcel_for_pickup || '',
        sms_template_parcel_otw_to_destination_hub:
          settingsData.sms_template_parcel_otw_to_destination_hub || '',
        sms_template_parcel_created:
          settingsData.sms_template_parcel_created || '',
      });
    }
  }, [settingsData]); // Remove form from dependencies

  const handleSubmit = (values: SMSTemplateForm) => {
    mutate(values, {
      onSuccess: () => {
        successNotification('SMS templates updated successfully!');
      },
      onError: () => {
        errorNotification('Failed to update SMS templates.');
      },
    });
  };

  return (
    <Box pos="relative">
      <LoadingOverlay visible={isPending} />
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="lg">
          <Group justify="space-between">
            <Text fw={500}>SMS Message Templates</Text>
            <Group>
              <Button
                type="submit"
                leftSection={<IconDeviceFloppy size={16} />}
                loading={isPending}
                disabled={isPending}
              >
                Save Changes
              </Button>
            </Group>
          </Group>

          <Grid>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <TemplateCard
                form={form}
                title="Parcel Ready for Pickup"
                description="Sent when a parcel is ready for customer pickup"
                fieldName="sms_template_parcel_for_pickup"
                placeholder="Your parcel {%ref_number%} is ready for pickup at our hub."
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <TemplateCard
                form={form}
                title="Parcel in Transit to Destination Hub"
                description="Sent when a parcel is on the way to its destination hub"
                fieldName="sms_template_parcel_otw_to_destination_hub"
                placeholder="Parcel {%ref_number%} is on its way to the destination hub."
              />
            </Grid.Col>
            <Grid.Col span={12}>
              <TemplateCard
                form={form}
                title="Parcel Created"
                description="Sent when a new parcel is created in the system"
                fieldName="sms_template_parcel_created"
                placeholder="Your parcel {%ref_number%} has been registered in our system."
              />
            </Grid.Col>
          </Grid>

          <Card withBorder bg="blue.0">
            <Text size="sm" fw={500}>
              Template Variables
            </Text>
            <Text size="sm" mt="xs">
              Use <code>{'{%ref_number%}'}</code> to include the parcel
              tracking/reference number in your messages.
            </Text>
            <Text size="sm" mt="xs">
              Example: "Your booking reference number is {'{%ref_number%}'}"
            </Text>
          </Card>
        </Stack>
      </form>
    </Box>
  );
}

export default SMSTemplates;

const TemplateCard = ({
  title,
  description,
  fieldName,
  placeholder,
  form,
}: {
  title: string;
  description: string;
  fieldName: keyof SMSTemplateForm;
  placeholder: string;
  form: any;
}) => (
  <Card withBorder shadow="sm" p="lg" radius="md">
    <Card.Section withBorder p="md">
      <Text fw={500}>{title}</Text>
      <Text size="sm" c="dimmed">
        {description}
      </Text>
    </Card.Section>
    <Card.Section p="md">
      <Textarea
        autosize
        minRows={3}
        maxRows={6}
        placeholder={placeholder}
        {...form.getInputProps(fieldName)}
        required
      />
      <Box mt="xs">
        <Text size="xs" c="dimmed">
          Available variables: {'{%ref_number%}'}
        </Text>
      </Box>
    </Card.Section>
  </Card>
);
