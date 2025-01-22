import { Card, CardProps, Flex, Stack, Text } from '@mantine/core';
import { ReactNode } from 'react';

interface DashboardCardWrapperProps extends CardProps {
  title: string;
  blurred?: boolean;
  children?: ReactNode;
  rightSection?: ReactNode;
}

function DashboardCardWrapper({
  title,
  blurred = false,
  children,
  rightSection,
  ...cardProps
}: DashboardCardWrapperProps) {
  return (
    <Card
      shadow="sm"
      padding="lg"
      radius="md"
      style={{
        background: blurred
          ? 'rgba(255, 255, 255, 0.2)' // Transparent white background
          : 'white',
        backdropFilter: blurred ? 'blur(3.5px)' : 'none', // Apply blur effect
        filter: blurred ? 'blur(3.5px)' : 'none', // Optional additional blur
        border: blurred ? '1px solid rgba(255, 255, 255, 0.3)' : 'none', // Frosted glass border
        boxShadow: blurred
          ? '0 4px 6px rgba(0, 0, 0, 0.1), 0 1px 3px rgba(0, 0, 0, 0.06)' // Soft shadow
          : 'none',
        borderRadius: '12px', // Rounded corners
        pointerEvents: blurred ? 'none' : 'auto',
      }}
      {...cardProps}
    >
      <Stack align="flex-start">
        <Flex justify="space-between" align="center" style={{ width: '100%' }}>
          <Text fw="bold" size="lg" style={{ textAlign: 'left' }}>
            {title}
          </Text>
          {rightSection && (
            <div style={{ textAlign: 'right' }}>{rightSection}</div>
          )}
        </Flex>
        {children}
      </Stack>
    </Card>
  );
}

export default DashboardCardWrapper;
