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
import { useAuth } from '../AuthProvider';

interface HeaderProps {
  setOpened: Dispatch<SetStateAction<boolean>>;
}

function Header({ setOpened }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const matches = useMediaQuery('(min-width: 768px)');
  console.log(matches);
  const { currentUser } = useAuth();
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
              {currentUser?.firstname?.charAt(0)}
              {currentUser?.lastname?.charAt(0)}
            </Avatar>
            <Stack gap={5}>
              <Text fs={'20'} fw={'500'} c={'phBlue.9'}>
                {currentUser?.firstname ?? ''} {currentUser?.middlename ?? ''}{' '}
                {currentUser?.lastname ?? ''}
              </Text>
              <Badge size="xs" variant="dot" color="green">
                {currentUser?.role?.name ?? 'User'}
              </Badge>
            </Stack>
          </Flex>
        </Flex>
      </Flex>
    </Paper>
  );
}

export default Header;
