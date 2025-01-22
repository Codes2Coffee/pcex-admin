import DashboardCardWrapper from './CardWrapper';
import { Button } from '@mantine/core';
import { IconCalendarMonthFilled } from '@tabler/icons-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

const getPast12Months = () => {
  const months = [];
  const currentDate = new Date();

  for (let i = 0; i < 12; i++) {
    const month = new Date(currentDate);
    month.setMonth(currentDate.getMonth() - i);

    const monthName = month.toLocaleString('default', { month: 'short' }); // Get abbreviated month name (e.g., "Jan")
    months.unshift({
      month: monthName,
      value: Math.floor(Math.random() * 5000) + 1000,
    }); // Random value for demonstration
  }

  return months;
};

const data = getPast12Months();

const getMaxValue = (data: any[]) => {
  return Math.max(...data.map((item) => item.value));
};

const maxValue = getMaxValue(data);

function AveMonthly() {
  return (
    <DashboardCardWrapper
      blurred
      rightSection={
        <Button
          variant="subtle"
          color="defaultBlue.9"
          leftSection={<IconCalendarMonthFilled />}
        >
          2025
        </Button>
      }
      title="Avg. Monthly Delivered"
    >
      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          width={500}
          height={300}
          data={data}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            horizontal={false}
            vertical={false}
          />
          <XAxis dataKey="month" />
          <YAxis
            domain={[0, maxValue]} // Dynamic Y-axis based on the highest value
          />
          <Tooltip />
          <Bar dataKey="value" fill="url(#gradient)" radius={[5, 5, 0, 0]} />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFE201" stopOpacity={1} />
              <stop offset="100%" stopColor="#ffffff" stopOpacity={1} />
            </linearGradient>
          </defs>
        </BarChart>
      </ResponsiveContainer>
    </DashboardCardWrapper>
  );
}

export default AveMonthly;
