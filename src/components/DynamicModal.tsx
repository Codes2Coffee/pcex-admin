import React from 'react';
import { Modal, Group, Button, Text, Stack } from '@mantine/core';
import {
  IconExclamationCircleFilled,
  IconCircleCheckFilled,
  IconInfoCircleFilled,
  IconAlertHexagonFilled,
} from '@tabler/icons-react';

type ModalType = 'error' | 'warning' | 'info' | 'success';

interface DynamicModalProps {
  opened: boolean;
  onClose: () => void;
  type: ModalType;
  title: string;
  description?: string;
  cancelLabel?: string;
  proceedLabel?: string;
  onCancel?: () => void;
  onProceed?: () => void;
  proceedLoading?: boolean;
}

const iconMap: Record<ModalType, React.ReactNode> = {
  error: <IconExclamationCircleFilled size={48} color="red" />,
  warning: <IconAlertHexagonFilled size={48} color="orange" />,
  info: <IconInfoCircleFilled size={48} color="blue" />,
  success: <IconCircleCheckFilled size={48} color="green" />,
};

const colorMap: Record<ModalType, string> = {
  error: 'red',
  warning: 'orange',
  info: 'blue',
  success: 'green',
};

export const DynamicModal: React.FC<DynamicModalProps> = ({
  opened,
  onClose,
  type,
  title,
  description,
  cancelLabel = 'Close',
  proceedLabel = 'Proceed',
  onCancel,
  onProceed,
  proceedLoading = false,
}) => {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      centered
      size="sm"
      withCloseButton={false}
      overlayProps={{
        color: colorMap[type],
        opacity: 0.2,
        blur: 2,
      }}
    >
      <Stack align="center" mb="lg">
        {iconMap[type]}
        <Text
          fw="bold"
          size="lg"
          mt="sm"
          mb="xs"
          style={{ textAlign: 'center' }}
        >
          {title}
        </Text>
        {description && (
          <Text size="sm" c="dimmed" style={{ textAlign: 'center' }}>
            {description}
          </Text>
        )}
      </Stack>
      <Group justify={'center'} mt="lg">
        {onCancel && (
          <Button variant="light" color={'gray'} onClick={onCancel}>
            {cancelLabel}
          </Button>
        )}
        {onProceed && (
          <Button
            color={'phBlue.9'}
            onClick={onProceed}
            loading={proceedLoading}
          >
            {proceedLabel}
          </Button>
        )}
      </Group>
    </Modal>
  );
};
