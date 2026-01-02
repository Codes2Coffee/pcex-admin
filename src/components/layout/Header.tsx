import {
  ActionIcon,
  Avatar,
  Badge,
  Burger,
  Flex,
  // Indicator,
  Paper,
  Stack,
  Text,
  Menu,
  rem,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import {
  IconBellFilled,
  IconSettingsFilled,
  IconChevronDown,
} from '@tabler/icons-react';
import DynamicBreadcrumbs from '../DynamicBreadcrumbs';
import { useAuth } from '../AuthProvider';
import { useNavigate } from 'react-router';
import Notifications from '../Notifications';

interface HeaderProps {
  setOpened: Dispatch<SetStateAction<boolean>>;
}

function Header({ setOpened }: HeaderProps) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const isMobile = useMediaQuery('(max-width: 768px)');
  const isSmallMobile = useMediaQuery('(max-width: 480px)');
  const { currentUser } = useAuth();

  useEffect(() => {
    setOpened(open);
  }, [open]);

  const actionIconSize = isMobile ? 34 : 42;
  const avatarSize = isMobile ? 36 : 42;

  return (
    <Paper
      radius={'xs'}
      pos={'sticky'}
      top={10}
      style={{ zIndex: 5 }}
      shadow="xs"
      p={{ base: 'sm', sm: 'md' }}
    >
      <Flex justify={'space-between'} align={'center'} gap="sm">
        <Flex gap={10} align="center">
          <Burger
            opened={open}
            onClick={() => setOpen((prev) => !prev)}
            hiddenFrom="sm"
            size="sm"
          />
          <DynamicBreadcrumbs />
        </Flex>

        <Flex gap={{ base: 'xs', sm: 'md' }} align={'center'}>
          {!isSmallMobile && (
            <>
              {/* <ActionIcon
                variant="outline"
                color="phBlue.9"
                size={actionIconSize}
                disabled
              >
                <Indicator color="yellow">
                  <IconBellFilled style={{ width: rem(18), height: rem(18) }} />
                </Indicator>
              </ActionIcon> */}
              <Notifications actionIconSize={actionIconSize} />
              <ActionIcon
                variant="outline"
                size={actionIconSize}
                color="phBlue.9"
                onClick={() => navigate('settings')}
              >
                <IconSettingsFilled
                  style={{ width: rem(18), height: rem(18) }}
                />
              </ActionIcon>
            </>
          )}

          <Menu
            shadow="md"
            width={200}
            position="bottom-end"
            disabled={!isSmallMobile}
          >
            <Menu.Target>
              <Flex gap={8} align="center" style={{ cursor: 'pointer' }}>
                <Avatar size={avatarSize}>
                  {currentUser?.firstname?.charAt(0)}
                  {currentUser?.lastname?.charAt(0)}
                </Avatar>

                {!isMobile && (
                  <Stack gap={5}>
                    <Text size="sm" fw={'500'} c={'phBlue.9'}>
                      {currentUser?.firstname ?? ''}{' '}
                      {currentUser?.middlename ?? ''}{' '}
                      {currentUser?.lastname ?? ''}
                    </Text>
                    <Badge size="xs" variant="dot" color="green">
                      {currentUser?.super_user
                        ? 'Super Admin'
                        : (currentUser?.role?.name ?? 'User')}
                    </Badge>
                  </Stack>
                )}

                {isSmallMobile && <IconChevronDown size={16} />}
              </Flex>
            </Menu.Target>

            <Menu.Dropdown>
              <Menu.Label>
                <Text size="sm" fw={500}>
                  {currentUser?.firstname} {currentUser?.lastname}
                </Text>
                <Badge size="xs" variant="dot" color="green">
                  {currentUser?.super_user
                    ? 'Super Admin'
                    : (currentUser?.role?.name ?? 'User')}
                </Badge>
              </Menu.Label>
              <Menu.Divider />
              <Menu.Item
                leftSection={<IconBellFilled size={14} />}
                onClick={() => console.log('Notifications clicked')}
              >
                Notifications
              </Menu.Item>
              <Menu.Item
                leftSection={<IconSettingsFilled size={14} />}
                onClick={() => navigate('settings')}
              >
                Settings
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Flex>
      </Flex>
    </Paper>
  );
}

export default Header;
