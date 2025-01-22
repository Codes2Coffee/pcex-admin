import { Grid, Image } from '@mantine/core';
import useDashboardSelector from '../../hooks/useDashboardSelector';
import DashboardCard from '@/components/dashboard/Card';
import PackageDelivered from '@/assets/svg/package-delivered.svg';
import PackageActive from '@/assets/svg/package-active.svg';
import PackageCanceled from '@/assets/svg/package-canceled.svg';
import PackageReturned from '@/assets/svg/package-return.svg';
import AveMonthly from '@/components/dashboard/AveMonthly';
import HeatMap from '@/components/dashboard/HeatMap';

function Dashboard() {
  useDashboardSelector('dashboard');
  return (
    <Grid>
      <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
        <DashboardCard
          Icon={<Image src={PackageDelivered} w={54} />}
          percentage={12}
          title="Total delivered"
          value={1000000}
          trend="negative"
          blurred
        />
      </Grid.Col>
      <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
        <DashboardCard
          Icon={<Image src={PackageActive} w={54} />}
          percentage={12}
          title="On Delivery"
          value={1000}
          trend="positive"
          blurred
        />
      </Grid.Col>
      <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
        <DashboardCard
          Icon={<Image src={PackageCanceled} w={54} />}
          percentage={12}
          title="Canceled"
          value={1000}
          trend="negative"
          blurred
        />
      </Grid.Col>
      <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
        <DashboardCard
          Icon={<Image src={PackageReturned} w={54} />}
          percentage={12}
          title="Returned"
          value={1000}
          trend="positive"
          blurred
        />
      </Grid.Col>
      <Grid.Col span={{ base: 12, md: 6, lg: 6 }}>
        <AveMonthly />
      </Grid.Col>
      <Grid.Col span={{ base: 12, md: 6, lg: 6 }}>
        <HeatMap />
      </Grid.Col>
    </Grid>
  );
}

export default Dashboard;
