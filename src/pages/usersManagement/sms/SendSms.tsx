import {
  Button,
  Flex,
  Grid,
  Stack,
  Text,
  Textarea,
  TextInput,
  LoadingOverlay,
  Card,
  Group,
  Avatar,
  Divider,
  Box,
  Title,
} from '@mantine/core';
import { IconSend, IconMessage } from '@tabler/icons-react';
import ContentWrapper from '../../../components/ContentWrapper';
import { useForm } from '@mantine/form';
import { usePost } from '@/hooks/react-query/react-query';
import { errorNotification, successNotification } from '@/helpers/notification';
import { useState } from 'react';
import useDashboardSelector from '@/hooks/useDashboardSelector';

interface SendSMSForm {
  number: string;
  message: string;
}

function SendSMS() {
  useDashboardSelector('sms');
  const [characterCount, setCharacterCount] = useState(0);
  const SMS_CHARACTER_LIMIT = 160; // Standard SMS character limit

  const { mutate, isPending } = usePost('/admin/sms/send');

  const form = useForm<SendSMSForm>({
    initialValues: {
      number: '',
      message: '',
    },
    validate: {
      number: (value) => {
        if (!value) return 'Phone number is required';
        // Clean the number and validate Philippine mobile format (11 digits starting with 09)
        const cleanedNumber = value.replace(/\D/g, '');
        if (!/^09\d{9}$/.test(cleanedNumber)) {
          return 'Phone number must be 11 digits and start with 09';
        }
        return null;
      },
      message: (value) => {
        if (!value) return 'Message is required';
        if (value.length > 500)
          return 'Message is too long (max 500 characters)';
        return null;
      },
    },
  });

  const handleSubmit = (values: SendSMSForm) => {
    // Clean the phone number by removing any non-digit characters
    const cleanedNumber = values.number.replace(/\D/g, '');

    mutate(
      { ...values, number: cleanedNumber },
      {
        onSuccess: () => {
          successNotification('SMS sent successfully!');
          form.reset();
          setCharacterCount(0);
        },
        onError: (error: any) => {
          errorNotification(
            error.response?.data?.message ||
              'Failed to send SMS. Please try again.',
          );
        },
      },
    );
  };

  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.currentTarget.value;
    form.setFieldValue('message', value);
    setCharacterCount(value.length);
  };

  const calculateMessageCount = () => {
    return Math.ceil(characterCount / SMS_CHARACTER_LIMIT);
  };

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack px={50} mt={50} gap={40}>
        <Flex justify={'space-between'} align={'center'}>
          <Title order={3} c="defaultBlue.9">
            Send SMS
          </Title>
          <Flex gap={10} align={'center'}>
            <Button
              color="defaultBlue.9"
              variant="outline"
              onClick={() => {
                form.reset();
                setCharacterCount(0);
              }}
            >
              Clear
            </Button>
            <Button
              color="phBlue.9"
              type="submit"
              leftSection={<IconSend size={18} />}
              loading={isPending}
              disabled={isPending}
            >
              Send Message
            </Button>
          </Flex>
        </Flex>

        <ContentWrapper>
          <Grid>
            <Grid.Col span={8}>
              <Stack gap="lg">
                <Text size="md" fw={600}>
                  Send SMS Message
                </Text>

                <TextInput
                  label="Phone Number"
                  placeholder="Enter recipient's phone number (e.g., 09123456789)"
                  required
                  {...form.getInputProps('number')}
                  type="number"
                />

                <Textarea
                  label="Message"
                  placeholder="Type your message here..."
                  required
                  autosize
                  minRows={4}
                  maxRows={8}
                  onChange={handleMessageChange}
                  value={form.values.message}
                  error={form.errors.message}
                  rightSection={
                    <Box pr="xs" style={{ alignSelf: 'flex-end' }}>
                      <Text
                        size="xs"
                        c={characterCount > 500 ? 'red' : 'dimmed'}
                      >
                        {characterCount}/500
                      </Text>
                    </Box>
                  }
                />

                {characterCount > 0 && (
                  <Card withBorder padding="sm" radius="md">
                    <Group justify="space-between">
                      <Text size="sm">Message preview:</Text>
                      <Text size="sm" fw={500}>
                        {calculateMessageCount()}{' '}
                        {calculateMessageCount() === 1 ? 'SMS' : 'SMSs'}
                      </Text>
                    </Group>
                    <Divider my="xs" />
                    <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>
                      {form.values.message}
                    </Text>
                  </Card>
                )}
              </Stack>
            </Grid.Col>

            <Grid.Col span={4}>
              <Card withBorder shadow="sm" padding="lg" radius="md">
                <Flex direction="column" align="center" gap="md">
                  <Avatar color="blue" size="lg" radius="xl">
                    <IconMessage size={30} />
                  </Avatar>
                  <Text fw={500} ta="center">
                    SMS Guidelines
                  </Text>
                  <Divider w="100%" />
                  <Text size="sm" c="dimmed">
                    • Standard SMS length is 160 characters
                    <br />
                    • Ensure you have proper consent to send messages
                    <br />• Double-check the recipient's number
                  </Text>
                </Flex>
              </Card>
            </Grid.Col>
          </Grid>
        </ContentWrapper>

        <LoadingOverlay visible={isPending} />
      </Stack>
    </form>
  );
}

export default SendSMS;
