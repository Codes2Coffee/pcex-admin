import { Grid, Image } from '@mantine/core';
import useDashboardSelector from '../../hooks/useDashboardSelector';
import DashboardCard from '@/components/dashboard/Card';
import PackageDelivered from '@/assets/svg/package-delivered.svg';
import PackageActive from '@/assets/svg/package-active.svg';
// import PackageCanceled from '@/assets/svg/package-canceled.svg';
// import PackageReturned from '@/assets/svg/package-return.svg';
import AveMonthly from '@/components/dashboard/AveMonthly';
// import HeatMap from '@/components/dashboard/HeatMap';
import { useGet } from '@/hooks/react-query/react-query';
import { IconAlertCircle, IconTrendingUp } from '@tabler/icons-react';

function Dashboard() {
  useDashboardSelector('dashboard');
  const { data } = useGet('/admin/analytics', ['getAdminAnalytics']);
  console.log('analytics', data);
  return (
    <Grid>
      <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
        <DashboardCard
          Icon={<Image src={PackageDelivered} w={54} />}
          percentage={data?.deliveredPercentageVsLastMonth}
          title="Total delivered"
          value={data?.totalDelivered}
          trend={
            data?.deliveredPercentageVsLastMonth > 0 ? 'positive' : 'negative'
          }
          // blurred
        />
      </Grid.Col>
      <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
        <DashboardCard
          Icon={<Image src={PackageActive} w={54} />}
          percentage={data?.activePercentageVsLastMonth}
          title="On Delivery"
          value={data?.totalActive}
          trend={
            data?.activePercentageVsLastMonth > 0 ? 'positive' : 'negative'
          }
          // blurred
        />
      </Grid.Col>
      <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
        <DashboardCard
          Icon={<IconTrendingUp color="green" size={40} />}
          percentage={data?.salesPercentageVsLastMonth}
          title="Total Sales"
          value={data?.totalSales}
          trend={data?.salesPercentageVsLastMonth > 0 ? 'positive' : 'negative'}
          // blurred
        />
      </Grid.Col>
      <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
        <DashboardCard
          Icon={<IconAlertCircle color="orange" size={40} />}
          percentage={data?.issuesPercentageVsLastMonth}
          title="Issues"
          value={data?.totalIssues}
          trend={
            data?.issuesPercentageVsLastMonth > 0 ? 'positive' : 'negative'
          }
          // blurred
        />
      </Grid.Col>
      <Grid.Col span={{ base: 12, md: 12, lg: 12 }}>
        <AveMonthly />
      </Grid.Col>
      {/* <Grid.Col span={{ base: 12, md: 6, lg: 6 }}>
        <HeatMap />
      </Grid.Col> */}
    </Grid>
  );
}

export default Dashboard;
