import {
  ActionIcon,
  Avatar,
  Badge,
  Burger,
  Flex,
  Indicator,
  Paper,
  Stack,
  Text,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { IconBellFilled, IconSettingsFilled } from '@tabler/icons-react';
import DynamicBreadcrumbs from '../DynamicBreadcrumbs';
import { useGet } from '@/hooks/react-query/react-query';

interface HeaderProps {
  setOpened: Dispatch<SetStateAction<boolean>>;
}

function Header({ setOpened }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const matches = useMediaQuery('(min-width: 768px)');
  const { data: userData } = useGet('/admin/user/profile', [
    'getCurrentProfile',
  ]);
  console.log('user: ', userData);
  console.log(matches);
  console.log('current', localStorage.getItem('currentUser'));
  useEffect(() => {
    setOpened(open);
  }, [open]);
  return (
    <Paper
      radius={'xs'}
      pos={'sticky'}
      top={10}
      style={{ zIndex: 5 }}
      shadow="sm"
    >
      <Flex justify={'space-between'} px={40} py={20} align={'center'}>
        <Flex gap={10}>
          <Burger
            opened={open}
            onClick={() => setOpen((prev) => !prev)}
            hiddenFrom="sm"
            size="sm"
          />
          <DynamicBreadcrumbs />
        </Flex>

        <Flex gap={16} align={'center'}>
          <ActionIcon variant="outline" color="phBlue.9" size={42}>
            <Indicator color="yellow">
              <IconBellFilled />
            </Indicator>
          </ActionIcon>
          <ActionIcon variant="outline" size={42} color="phBlue.9">
            <IconSettingsFilled />
          </ActionIcon>
          <Flex gap={20} align={'center'}>
            <Avatar size={42}>
              {userData?.firstname?.charAt(0)}
              {userData?.lastname?.charAt(0)}
            </Avatar>
            <Stack gap={5}>
              <Text fs={'20'} fw={'500'} c={'phBlue.9'}>
                {userData?.firstname ?? ''} {userData?.middlename ?? ''}{' '}
                {userData?.lastname ?? ''}
              </Text>
              <Badge size="xs" variant="dot" color="green">
                {userData?.super_user ? 'Super Admin' : 'Admin'}
              </Badge>
            </Stack>
          </Flex>
        </Flex>
      </Flex>
    </Paper>
  );
}

export default Header;
