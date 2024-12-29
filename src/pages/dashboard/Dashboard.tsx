import { Text } from '@mantine/core';
import useDashboardSelector from '../../hooks/useDashboardSelector';

function Dashboard() {
  useDashboardSelector('dashboard');
  return (
    <div>
      <Text>Dashboard</Text>
    </div>
  );
}

export default Dashboard;
