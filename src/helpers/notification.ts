import { showNotification } from '@mantine/notifications';
import { IconCheck, IconX, Icon as IconType } from '@tabler/icons-react';
import { DefaultMantineColor, Box } from '@mantine/core';

export const defaultNotification = (
  message: string,
  color: DefaultMantineColor,
  status: string,
  Icon: IconType
) =>
  showNotification({
    withBorder: true,
    withCloseButton: true,
    color: color,
    message: status,
    title: message,
    icon: typeof Icon,
  });

export const errorNotification = (message: string) =>
  defaultNotification(message, 'red', 'Error', IconX);

export const successNotification = (message: string) =>
  defaultNotification(message, 'green', 'Success', IconCheck);
