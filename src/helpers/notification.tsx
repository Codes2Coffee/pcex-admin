import { showNotification } from '@mantine/notifications';
import { IconCheck, IconX } from '@tabler/icons-react';
import { DefaultMantineColor } from '@mantine/core';
import { ReactNode } from 'react';

export const defaultNotification = (
  message: string,
  color: DefaultMantineColor,
  status: string,
  Icon: ReactNode,
) =>
  showNotification({
    withBorder: true,
    withCloseButton: true,
    color: color,
    message: status,
    title: message,
    icon: Icon, // Invoke the icon component with props
  });

export const errorNotification = (message: string) =>
  defaultNotification(message, 'red', 'Error', <IconX />);

export const successNotification = (message: string) =>
  defaultNotification(message, 'green', 'Success', <IconCheck />);
