import { useGet } from '@/hooks/react-query/react-query';
import { getRemittanceStatusInfo } from '@/utils';
import { formatToPeso } from '@/utils/formatters';
import {
  Modal,
  Text,
  Table,
  Loader,
  Stack,
  Center,
  Flex,
  Badge,
} from '@mantine/core';
import { useMemo } from 'react';

interface Props {
  close: () => void;
  opened: boolean;
  id: string;
  date: string;
}

function RemitDetailsModal({ close, id, opened, date }: Props) {
  const { data, isLoading, isRefetching } = useGet(`/admin/remittance/${id}`, [
    'getRemittanceId',
  ]);

  const details = useMemo(() => {
    if (Array.isArray(data)) {
      return data[0];
    }
    return data;
  }, [data]);

  if (isLoading || isRefetching) {
    return (
      <Modal onClose={close} opened={opened}>
        <Center>
          <Loader type="dots" />
        </Center>
      </Modal>
    );
  }

  if (!details) {
    return (
      <Modal onClose={close} opened={opened}>
        <Text>No data available</Text>
      </Modal>
    );
  }

  const rows = details.parcels.map((parcel: any) => (
    <Table.Tr key={parcel._id}>
      <Table.Td>{parcel.tracking_number}</Table.Td>
      <Table.Td>{formatToPeso(parcel.shipping)}</Table.Td>
    </Table.Tr>
  ));

  return (
    <Modal
      onClose={close}
      opened={opened}
      title={
        <Text size="lg" fw={600} c={'phBlue.9'}>
          Remittance Details ({date})
        </Text>
      }
    >
      <Stack>
        <Text>
          <Text span fw={700}>
            Total Profit:
          </Text>{' '}
          {formatToPeso(details.total_profit)}
        </Text>
        <Flex align={'center'} gap={10}>
          <Text span fw={700}>
            Status:
          </Text>
          <Badge color={getRemittanceStatusInfo(details.status).color}>
            {getRemittanceStatusInfo(details.status).label}
          </Badge>
        </Flex>
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Tracking Number</Table.Th>
              <Table.Th>Shipping</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>{rows}</Table.Tbody>
        </Table>
      </Stack>
    </Modal>
  );
}

export default RemitDetailsModal;
