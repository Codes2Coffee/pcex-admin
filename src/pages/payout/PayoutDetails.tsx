import {
  Modal,
  Text,
  Stack,
  Group,
  Divider,
  Paper,
  Table,
  Button,
  Flex,
  Avatar,
  ActionIcon,
  Tooltip,
  CopyButton,
  useMantineTheme,
  LoadingOverlay,
  Badge,
} from '@mantine/core';
import {
  IconCalendar,
  IconCash,
  IconReceipt,
  IconCopy,
  IconDownload,
  IconClock,
  IconCheck,
  IconFile,
  IconEye,
  IconPhoto,
  IconFileTypePdf,
  IconFileTypeDoc,
  IconFileTypeXls,
  IconExternalLink,
  IconWallet,
  IconBuildingBank,
  IconQrcode,
} from '@tabler/icons-react';
// import { useDisclosure } from '@mantine/hooks';
import { formatIsoDateOnly, formatToPeso } from '@/utils/formatters';
import { getPayoutStatus } from '@/utils';
import { useGet } from '@/hooks/react-query/react-query';
import PhotoViewWrapper from '@/components/PhotoViewWrapper';

interface PayoutDetailsModalProps {
  opened: boolean;
  onClose: () => void;
  id: string;
}

export function PayoutDetailsModal({
  opened,
  onClose,
  id,
}: PayoutDetailsModalProps) {
  const theme = useMantineTheme();
  //   const [receiptOpened, { open: openReceipt, close: closeReceipt }] =
  //     useDisclosure(false);
  const { data: payout, isLoading } = useGet(`/admin/payout/${id}`, [
    `getPayoutDetails-${id}`,
  ]);
  return (
    <>
      <Modal
        opened={opened}
        onClose={onClose}
        title="Payout Details"
        size="lg"
        centered
        padding="xl"
        radius="md"
      >
        <LoadingOverlay
          visible={isLoading}
          zIndex={1000}
          overlayProps={{ radius: 'sm', blur: 2 }}
          loaderProps={{ type: 'dots' }}
        />
        <Stack gap="lg">
          {/* Header Section */}
          <Group justify="space-between">
            <Group gap="xs">
              <Text fw={600} size="xl">
                Batch #{payout?.batch_id}
              </Text>
              {getPayoutStatus(payout?.status)}
            </Group>
            <CopyButton value={payout?.batch_id}>
              {({ copied, copy }) => (
                <Tooltip label={copied ? 'Copied!' : 'Copy Batch ID'}>
                  <ActionIcon variant="subtle" onClick={copy}>
                    {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
                  </ActionIcon>
                </Tooltip>
              )}
            </CopyButton>
          </Group>

          <Divider />

          {/* Bank Information Section */}
          {payout?.bank && (
            <>
              <Divider label="Bank Details" labelPosition="center" />
              <Paper withBorder p="md" radius="md">
                <Stack gap="sm">
                  <Group>
                    <Avatar
                      color={payout.bank.type === 'e-wallet' ? 'teal' : 'blue'}
                      radius="xl"
                    >
                      {payout.bank.type === 'e-wallet' ? (
                        <IconWallet size={20} />
                      ) : (
                        <IconBuildingBank size={20} />
                      )}
                    </Avatar>
                    <div>
                      <Text c="dimmed" size="sm">
                        {payout.bank.type === 'e-wallet' ? 'E-Wallet' : 'Bank'}
                      </Text>
                      <Text fw={700}>{payout.bank.bank_name}</Text>
                    </div>
                  </Group>

                  <Table>
                    <Table.Tbody>
                      <Table.Tr>
                        <Table.Td w={150}>
                          <Text c="dimmed">Account Name</Text>
                        </Table.Td>
                        <Table.Td>
                          <Text>{payout.bank.account_name}</Text>
                        </Table.Td>
                      </Table.Tr>
                      <Table.Tr>
                        <Table.Td>
                          <Text c="dimmed">Account Number</Text>
                        </Table.Td>
                        <Table.Td>
                          <Text>{payout.bank.account_number}</Text>
                        </Table.Td>
                      </Table.Tr>
                      <Table.Tr>
                        <Table.Td>
                          <Text c="dimmed">Account Type</Text>
                        </Table.Td>
                        <Table.Td>
                          <Badge
                            color={
                              payout.bank.type === 'e-wallet' ? 'teal' : 'blue'
                            }
                            variant="light"
                          >
                            {payout.bank.type ?? 'Bank'}
                          </Badge>
                        </Table.Td>
                      </Table.Tr>
                    </Table.Tbody>
                  </Table>

                  {payout.bank.qr && (
                    <Group justify="flex-end" mt="sm">
                      <Button
                        leftSection={<IconQrcode size={18} />}
                        variant="outline"
                        onClick={() => window.open(payout.bank.qr, '_blank')}
                      >
                        View QR Code
                      </Button>
                    </Group>
                  )}
                </Stack>
              </Paper>
            </>
          )}

          {/* Summary Cards */}
          <Group grow>
            <Paper withBorder p="md" radius="md">
              <Group>
                <Avatar color="blue" radius="xl">
                  <IconCash size={20} />
                </Avatar>
                <div>
                  <Text c="dimmed" size="sm">
                    Total Amount
                  </Text>
                  <Text fw={700} size="xl">
                    {formatToPeso(payout?.amount)}
                  </Text>
                </div>
              </Group>
            </Paper>

            <Paper withBorder p="md" radius="md">
              <Group>
                <Avatar color="green" radius="xl">
                  <IconCash size={20} />
                </Avatar>
                <div>
                  <Text c="dimmed" size="sm">
                    Disbursed Amount
                  </Text>
                  <Text fw={700} size="xl">
                    {formatToPeso(payout?.disbursed_amount)}
                  </Text>
                </div>
              </Group>
            </Paper>
          </Group>

          <Group grow>
            <Paper withBorder p="md" radius="md">
              <Group>
                <Avatar color="orange" radius="xl">
                  <IconReceipt size={20} />
                </Avatar>
                <div>
                  <Text c="dimmed" size="sm">
                    Total Deductions
                  </Text>
                  <Text fw={700} size="xl">
                    {formatToPeso(payout?.total_deduction)}
                  </Text>
                </div>
              </Group>
            </Paper>

            <Paper withBorder p="md" radius="md">
              <Group>
                <Avatar color="gray" radius="xl">
                  <IconCalendar size={20} />
                </Avatar>
                <div>
                  <Text c="dimmed" size="sm">
                    Disbursed Date
                  </Text>
                  <Text fw={700} size="md">
                    {payout?.disbursed_date
                      ? formatIsoDateOnly(payout?.disbursed_date)
                      : '-'}
                  </Text>
                </div>
              </Group>
            </Paper>
          </Group>

          {/* Deductions Section */}
          {payout?.deductions?.length > 0 && (
            <>
              <Divider label="Deductions" labelPosition="center" />
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Description</Table.Th>
                    <Table.Th ta="right">Amount</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {payout?.deductions.map((deduction: any, index: number) => (
                    <Table.Tr key={index}>
                      <Table.Td>{deduction.description}</Table.Td>
                      <Table.Td ta="right">
                        {formatToPeso(deduction.amount)}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </>
          )}

          {/* Documents Section */}
          {payout?.docs?.length > 0 && (
            <>
              <Divider label="Documents" labelPosition="center" />
              <Stack gap="sm">
                {payout?.docs.map((docUrl: string, index: number) => {
                  // Extract filename from URL
                  const fileName = decodeURIComponent(
                    docUrl.split('/').pop()?.split('?')[0] ||
                      `document_${index + 1}`,
                  ).replace(/^documents[\\/]disbursements[\\/]\d+-/, '');

                  // Determine file type
                  const fileExtension = fileName
                    .split('.')
                    .pop()
                    ?.toLowerCase();
                  const isImage = [
                    'jpg',
                    'jpeg',
                    'png',
                    'gif',
                    'webp',
                  ].includes(fileExtension || '');
                  const isPdf = fileExtension === 'pdf';
                  const isWordDoc = ['doc', 'docx'].includes(
                    fileExtension || '',
                  );
                  const isExcel = ['xls', 'xlsx', 'csv'].includes(
                    fileExtension || '',
                  );

                  // Choose appropriate icon
                  let fileIcon = (
                    <IconFile size={24} color={theme.colors.blue[6]} />
                  );
                  if (isImage)
                    fileIcon = (
                      <IconPhoto size={24} color={theme.colors.blue[6]} />
                    );
                  if (isPdf)
                    fileIcon = (
                      <IconFileTypePdf size={24} color={theme.colors.red[6]} />
                    );
                  if (isWordDoc)
                    fileIcon = (
                      <IconFileTypeDoc size={24} color={theme.colors.blue[6]} />
                    );
                  if (isExcel)
                    fileIcon = (
                      <IconFileTypeXls
                        size={24}
                        color={theme.colors.green[6]}
                      />
                    );

                  return (
                    <Paper key={index} p="sm" withBorder radius="md">
                      <Flex align="center" justify="space-between">
                        <Group gap="sm">
                          {fileIcon}
                          <Text size="sm" truncate maw={200}>
                            {fileName}
                          </Text>
                        </Group>
                        <Group gap="xs">
                          {isImage ? (
                            <Flex gap={10}>
                              <PhotoViewWrapper src={docUrl}>
                                <Tooltip label="View">
                                  <ActionIcon variant="subtle" color="blue">
                                    <IconEye size={16} />
                                  </ActionIcon>
                                </Tooltip>
                              </PhotoViewWrapper>
                              <Tooltip label="Open">
                                <ActionIcon
                                  variant="subtle"
                                  color="blue"
                                  onClick={() => {
                                    window.open(docUrl, '_blank');
                                  }}
                                >
                                  <IconExternalLink size={16} />
                                </ActionIcon>
                              </Tooltip>
                            </Flex>
                          ) : (
                            <Tooltip label="Download">
                              <ActionIcon
                                variant="subtle"
                                color="blue"
                                onClick={() => {
                                  const link = document.createElement('a');
                                  link.href = docUrl;
                                  link.download = fileName;
                                  document.body.appendChild(link);
                                  link.click();
                                  document.body.removeChild(link);
                                }}
                              >
                                <IconDownload size={16} />
                              </ActionIcon>
                            </Tooltip>
                          )}
                        </Group>
                      </Flex>
                    </Paper>
                  );
                })}
              </Stack>
            </>
          )}

          {/* Timeline Section */}
          <Divider label="Timeline" labelPosition="center" />
          <Stack gap="xs">
            <Group>
              <Avatar color="gray" radius="xl" size="sm">
                <IconClock size={16} />
              </Avatar>
              <div>
                <Text size="sm" fw={500}>
                  Created
                </Text>
                <Text size="xs" c="dimmed">
                  {formatIsoDateOnly(payout?.created_at)}
                </Text>
              </div>
            </Group>
            {payout?.disbursed_date && (
              <Group>
                <Avatar color="green" radius="xl" size="sm">
                  <IconCheck size={16} />
                </Avatar>

                <div>
                  <Text size="sm" fw={500}>
                    Disbursed
                  </Text>
                  <Text size="xs" c="dimmed">
                    {formatIsoDateOnly(payout?.disbursed_date)}
                  </Text>
                </div>
              </Group>
            )}
          </Stack>

          {/* Footer Actions */}
          <Group justify="flex-end" mt="md">
            <Button variant="default" onClick={onClose}>
              Close
            </Button>
            {/* <Button
              leftSection={<IconReceipt size={18} />}
              onClick={openReceipt}
            >
              View Receipt
            </Button> */}
          </Group>
        </Stack>
      </Modal>

      {/* Receipt Modal */}
      {/* <Modal
        opened={receiptOpened}
        onClose={closeReceipt}
        title="Payout Receipt"
        size="md"
        centered
      >
        <Stack>
          <Text>Receipt content would be displayed here</Text>
          <Group justify="flex-end">
            <Button variant="default" onClick={closeReceipt}>
              Close
            </Button>
            <Button leftSection={<IconDownload size={18} />}>Download</Button>
          </Group>
        </Stack>
      </Modal> */}
    </>
  );
}
