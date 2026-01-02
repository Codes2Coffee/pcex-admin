import { axios } from '@/config/axios';
import { useGet } from '@/hooks/react-query/react-query';
import { getTimeAgo } from '@/utils/formatters';
import {
  ActionIcon,
  Avatar,
  Button,
  Center,
  Divider,
  Group,
  Indicator,
  LoadingOverlay,
  Paper,
  Popover,
  rem,
  ScrollArea,
  Stack,
  Text,
} from '@mantine/core';
import {
  IconBell,
  IconBellFilled,
  //   IconChecks,
  IconRefresh,
} from '@tabler/icons-react';
import { useState } from 'react';

interface Props {
  actionIconSize: number;
}
function Notifications({ actionIconSize }: Props) {
  const [params, setParams] = useState({ limit: 10, page: 1 });
  const {
    data,
    refetch,
    isLoading,
    isRefetching: loading,
  } = useGet('/admin/notification', ['getAdminNotifications'], params);

  const handleRefresh = () => {
    refetch();
  };

  const handleNotificationClick = async (notificationId: string) => {
    try {
      await axios.patch(`/admin/notification/${notificationId}/read`);
      refetch();
      //   unreadRefetch();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };
  return (
    <Popover
      withArrow
      position="bottom-end"
      offset={5}
      //   opened={opened}
      //   onClose={close}
      withinPortal
    >
      <Popover.Target>
        <ActionIcon
          variant="outline"
          color="phBlue.9"
          size={actionIconSize}
          //   disabled
        >
          <Indicator color="yellow" disabled={data?.docs?.length < 1}>
            <IconBellFilled style={{ width: rem(18), height: rem(18) }} />
          </Indicator>
        </ActionIcon>
      </Popover.Target>
      <Popover.Dropdown style={{ width: rem(350) }} p={0}>
        <Stack gap={0}>
          <Group
            justify="space-between"
            style={{ padding: 'var(--mantine-spacing-sm)', paddingBottom: 0 }}
          >
            <Text fw={600} size="lg">
              Notifications
            </Text>
            <Group gap="xs">
              <ActionIcon
                variant="subtle"
                size="sm"
                onClick={handleRefresh}
                disabled={loading}
              >
                <IconRefresh size={16} />
              </ActionIcon>
              {/* {!unreadLoading && unreadCount?.count > 0 && (
                <Button
                  variant="subtle"
                  size="xs"
                  onClick={() =>
                    mutate(
                      {},
                      {
                        onSuccess: () => {
                          successNotificationv2(
                            "All notifications marked as read."
                          );
                          refetch();
                          unreadRefetch();
                        },
                      }
                    )
                  }
                  disabled={isPending}
                  rightSection={<IconChecks />}
                >
                  Mark all as read
                </Button>
              )} */}
            </Group>
          </Group>

          <Divider my="sm" />

          <LoadingOverlay visible={loading} overlayProps={{ blur: 1 }} />

          <ScrollArea.Autosize mah={400} type="scroll" scrollbarSize={4}>
            {!isLoading && data?.docs?.length === 0 ? (
              <Center
                style={{
                  padding: 'var(--mantine-spacing-xl)',
                  textAlign: 'center',
                }}
              >
                <Stack gap="xs" align="center">
                  <IconBell size={20} strokeWidth={1.5} opacity={0.5} />
                  <Text c="dimmed">No notifications yet</Text>
                </Stack>
              </Center>
            ) : (
              <Stack gap={0}>
                {data?.docs?.map((notification: any) => {
                  const timeAgo = getTimeAgo(notification.updated_at);
                  return (
                    <Paper
                      key={notification._id}
                      style={{
                        padding: 'var(--mantine-spacing-sm)',
                        borderRadius: 'var(--mantine-radius-sm)',
                        transition: 'background-color 150ms ease',
                        cursor: 'pointer',
                        ...(!notification.isRead && {
                          backgroundColor: 'var(--mantine-color-blue-0)',
                          borderLeft: `${rem(
                            3,
                          )} solid var(--mantine-color-blue-5)`,
                        }),
                      }}
                      onClick={async () => {
                        await handleNotificationClick(notification._id);
                      }}
                    >
                      <Group wrap="nowrap" align="flex-start">
                        <Avatar color="blue" radius="xl" size={40}>
                          <IconBell size={16} />
                        </Avatar>
                        <Stack gap={2} style={{ flex: 1 }}>
                          <Indicator
                            color="blue"
                            processing
                            withBorder
                            disabled={notification.isRead}
                          >
                            <Group justify="space-between" wrap="nowrap">
                              <Text fw={600} lineClamp={1}>
                                {notification.title}
                              </Text>
                            </Group>
                          </Indicator>
                          <Text size="sm" lineClamp={2}>
                            {notification.message}
                          </Text>
                          <Text
                            size="xs"
                            style={{
                              color: 'var(--mantine-color-gray-6)',
                              fontSize: 'var(--mantine-font-size-xs)',
                            }}
                          >
                            {timeAgo}
                          </Text>
                        </Stack>
                      </Group>
                    </Paper>
                  );
                })}
                {data?.hasNextPage && (
                  <>
                    <Divider />
                    <Group
                      justify="center"
                      style={{ padding: 'var(--mantine-spacing-xs)' }}
                    >
                      <Button
                        variant="subtle"
                        size="xs"
                        onClick={() =>
                          setParams((prev) => ({
                            ...prev,
                            limit: prev.limit + 10,
                          }))
                        }
                      >
                        Load more
                      </Button>
                    </Group>
                  </>
                )}
              </Stack>
            )}
          </ScrollArea.Autosize>

          {/* {notifications.length > 0 && (
            <>
              <Divider />
              <Group
                justify="center"
                style={{ padding: "var(--mantine-spacing-xs)" }}
              >
                <Button variant="subtle" size="xs">
                  View all notifications
                </Button>
              </Group>
            </>
          )} */}
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}

export default Notifications;
