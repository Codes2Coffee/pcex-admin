import { Badge, Card, Flex, Stack, Text } from '@mantine/core';

interface CardProps {
  Icon: React.ReactElement;
  title: string;
  value: number;
  percentage: number;
  trend: 'positive' | 'negative';
  blurred?: boolean;
}

function DashboardCard({
  Icon,
  percentage,
  title,
  value,
  trend,
  blurred = false,
}: CardProps) {
  return (
    <Card
      shadow="sm"
      padding="lg"
      radius="md"
      h={'100%'}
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
    >
      <Stack align="flex-start">
        <Flex align="center" gap={15}>
          {Icon}
          <Text fw="bold" size="lg" style={{ textAlign: 'left' }}>
            {title}
          </Text>
        </Flex>
        {value && (
          <Text style={{ fontSize: 25, fontWeight: 500 }} fw="bold">
            {value ? value?.toLocaleString('en-US') : ''}
          </Text>
        )}

        <Flex align="center" gap={10}>
          <Badge
            variant="outline"
            color={trend === 'negative' ? 'red' : 'green'}
          >
            {percentage
              ? trend === 'negative'
                ? '-' + percentage
                : '+' + percentage
              : 0}
            %
          </Badge>
          <Text c="gray" size="xs">
            vs last month
          </Text>
        </Flex>
      </Stack>
    </Card>
  );
}

export default DashboardCard;
