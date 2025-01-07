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

interface HeaderProps {
  setOpened: Dispatch<SetStateAction<boolean>>;
}

function Header({ setOpened }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const matches = useMediaQuery('(min-width: 768px)');
  console.log(matches);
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
          <ActionIcon variant="outline" color="#05004E" size={42}>
            <Indicator color="yellow">
              <IconBellFilled color="#05004E" />
            </Indicator>
          </ActionIcon>
          <ActionIcon variant="outline" size={42} color="#05004E">
            <IconSettingsFilled color="#05004E" />
          </ActionIcon>
          <Flex gap={20} align={'center'}>
            <Avatar size={42}>SJ</Avatar>
            <Stack gap={5}>
              <Text fs={'20'} fw={'500'}>
                Juan Dela Cruz
              </Text>
              <Badge size="xs" variant="dot" color="green">
                Super Admin
              </Badge>
            </Stack>
          </Flex>
        </Flex>
      </Flex>
    </Paper>
  );
}

export default Header;
