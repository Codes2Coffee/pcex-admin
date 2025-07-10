import { useAuth } from '@/components/AuthProvider';
import Can from '@/components/Can';
import ContentWrapper from '@/components/ContentWrapper';
import DynamicTable, { TabConfig } from '@/components/DynamicTable';
import { PermissionAdminModules } from '@/constants/permissions';
import { useGet } from '@/hooks/react-query/react-query';
import { maskAccountNumber } from '@/utils/formatters';
import { hasPermission } from '@/utils/permission';
import {
  Table,
  Badge,
  Group,
  Text,
  Title,
  Button,
  ActionIcon,
  Stack,
  useMantineTheme,
  Card,
  Grid,
  Avatar,
  Divider,
  Menu,
  Flex,
} from '@mantine/core';
import {
  IconQrcode,
  IconEdit,
  IconStarFilled,
  IconBuildingBank,
  IconWallet,
  IconDotsVertical,
  IconPencil,
} from '@tabler/icons-react';
import { useNavigate } from 'react-router';

interface Banks {
  id: string;
  name: string;
  bank_name: string;
  account_number: string;
  account_name: string;
  qr: string;
  active: boolean;
  primary: boolean;
  type: 'bank' | 'e-wallet';
}

function Banks() {
  const {
    data: banksData,
    isLoading,
    isRefetching,
  } = useGet('/admin/settings/banks', ['getHubBankDetails']);
  const theme = useMantineTheme();
  const navigate = useNavigate();
  const { currentUser, permissions } = useAuth();
  //

  const getBankIcon = (type?: 'bank' | 'e-wallet') => {
    return type === 'bank' ? (
      <IconBuildingBank size={20} color={theme.colors.blue[6]} />
    ) : (
      <IconWallet size={20} color={theme.colors.green[6]} />
    );
  };
  const rows = banksData?.map((bank: any, index: number) => (
    <Table.Tr key={index}>
      <Table.Td>
        <Group gap="sm">
          <Avatar
            size={40}
            radius="sm"
            color={bank.type === 'bank' ? 'blue' : 'green'}
          >
            {getBankIcon(bank.type)}
          </Avatar>
          <div>
            <Text fz="sm" fw={500}>
              {bank.name}
            </Text>
            <Text fz="xs" c="dimmed">
              {bank.bank_name}
            </Text>
          </div>
        </Group>
      </Table.Td>
      <Table.Td>
        <Stack gap={2}>
          <Text fz="sm">{bank.account_name}</Text>
          <Text fz="xs" c="dimmed">
            {maskAccountNumber(bank.account_number)}
          </Text>
        </Stack>
      </Table.Td>
      <Table.Td>
        <Badge color={bank?.active ? 'green' : 'red'}>
          {bank?.active ? 'Active' : 'Disabled'}
        </Badge>
      </Table.Td>
      <Table.Td>
        <Menu closeOnItemClick={false}>
          <Menu.Target>
            <ActionIcon variant="subtle" color="dark">
              <IconDotsVertical />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>Actions</Menu.Label>
            {bank.qr && (
              <Menu.Item
                leftSection={<IconQrcode size={14} />}
                color="phBlue.9"
                onClick={() => {
                  window.open(bank.qr, '_blank');
                }}
              >
                <span>Show QR</span>
              </Menu.Item>
            )}
            <Can I={PermissionAdminModules.settings.update_banks}>
              <Menu.Item
                leftSection={<IconPencil size={14} />}
                onClick={() => {
                  navigate(`edit-bank?id=${bank?._id ? bank._id : bank.id}`);
                }}
              >
                Edit
              </Menu.Item>
            </Can>
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  ));
  const tabConfig: TabConfig[] = [
    {
      label: 'Banks',
      data: {
        docs: banksData || [],
      },
      loading: isLoading || isRefetching,
      columns: ['Bank Details', 'Account', 'Status', 'Actions'],

      ...((currentUser?.super_user ||
        hasPermission({
          I: PermissionAdminModules.settings.add_bank,
          permissions: permissions,
        })) && {
        onAddNew: () => {
          navigate('create-bank');
        },
      }),
      emptyMessage: 'No Data to display.',
      rows: rows,
      hidePagination: true,
    },
  ];
  return (
    <>
      <ContentWrapper w={'100%'}>
        <Group justify="space-between">
          <Title order={2}>Bank Accounts</Title>
          {/* <Button
            leftSection={<IconPlus size={16} />}
            variant="light"
            onClick={() => navigate('create')}
          >
            Add New Bank
          </Button> */}
        </Group>
        <DynamicTable tabsConfig={tabConfig} />

        <Grid>
          {(banksData || [])
            .filter((b: any) => b.primary)
            .map((primaryBank: any) => (
              <Grid.Col key={primaryBank._id} span={{ base: 12, md: 6 }}>
                <Card withBorder radius="md" p="xl" pos={'relative'}>
                  <Can I={PermissionAdminModules.settings.update_banks}>
                    <ActionIcon
                      variant="light"
                      onClick={() =>
                        navigate(
                          `edit-bank?id=${primaryBank?._id ?? primaryBank?.id}`,
                        )
                      }
                      style={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        zIndex: 1,
                      }}
                    >
                      <IconEdit size={18} />
                    </ActionIcon>
                  </Can>
                  <Group justify="apart">
                    <Flex gap={20}>
                      <Avatar
                        size={48}
                        radius="sm"
                        color={primaryBank.type === 'bank' ? 'blue' : 'green'}
                      >
                        {getBankIcon(primaryBank.type)}
                      </Avatar>
                      <Stack>
                        <Text fz="lg" fw={700}>
                          {primaryBank.name}
                        </Text>
                        <Text fz="sm" c="dimmed">
                          {primaryBank.bank_name}
                        </Text>
                      </Stack>
                    </Flex>
                    <Badge
                      leftSection={<IconStarFilled size={12} />}
                      color="yellow"
                    >
                      Primary
                    </Badge>
                  </Group>

                  <Divider my="md" />

                  <Stack gap="xs">
                    <Group justify="apart">
                      <Text fz="sm" c="dimmed">
                        Account Name
                      </Text>
                      <Text fz="sm" fw={500}>
                        {primaryBank.account_name}
                      </Text>
                    </Group>
                    <Group justify="apart">
                      <Text fz="sm" c="dimmed">
                        Account Number
                      </Text>
                      <Text fz="sm" fw={500}>
                        {maskAccountNumber(primaryBank.account_number)}
                      </Text>
                    </Group>
                    <Group justify="apart">
                      <Text fz="sm" c="dimmed">
                        Status
                      </Text>
                      <Badge color={primaryBank.active ? 'green' : 'gray'}>
                        {primaryBank.active ? 'Active' : 'Inactive'}
                      </Badge>
                    </Group>
                  </Stack>

                  {primaryBank.qr && (
                    <Group mt={'md'}>
                      <Button
                        leftSection={<IconQrcode size={16} />}
                        variant="light"
                        size="sm"
                        onClick={() => {
                          window.open(primaryBank.qr, '_blank');
                        }}
                      >
                        Show QR Code
                      </Button>
                    </Group>
                  )}
                </Card>
              </Grid.Col>
            ))}
        </Grid>
      </ContentWrapper>
    </>
  );
}

export default Banks;
