import { useGet } from '@/hooks/react-query/react-query';
import DashboardCardWrapper from './CardWrapper';
import { Select } from '@mantine/core';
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
import { useState, useMemo } from 'react';

const getYearOptions = () => {
  const currentYear = new Date().getFullYear();
  const years = [];
  // Generate years from current year down to 5 years ago
  for (let i = 0; i <= 5; i++) {
    years.push(String(currentYear - i));
  }
  return years;
};

function AveMonthly() {
  const currentYear = new Date().getFullYear();
  const [params, setParams] = useState({ year: String(currentYear) });
  const [key, setKey] = useState(0);

  const { data } = useGet(
    '/admin/analytics/monthly-delivered',
    ['getMonthlyDelivered', params.year],
    params.year ? { year: params.year } : undefined,
  );

  // Transform API data to chart format
  const chartData = useMemo(() => {
    if (!data?.monthlyData) return [];

    return data.monthlyData.map((item: any) => ({
      month: item.monthName
        ? item.monthName.substring(0, 3) // Use first 3 letters of monthName (e.g., "January" -> "Jan")
        : new Date(Number(params.year), item.month - 1).toLocaleString(
            'default',
            { month: 'short' },
          ),
      value: item.delivered,
    }));
  }, [data, params.year]);

  const maxValue = useMemo(() => {
    if (!chartData.length) return 1000;
    const values = chartData.map(
      (item: { month: string; value: number }) => item.value,
    );
    return Math.max(...values, 20); // Minimum of 1000 for better visualization
  }, [chartData]);

  const yearOptions = getYearOptions();
  console.log('chartdata', chartData);

  return (
    <DashboardCardWrapper
      // blurred
      rightSection={
        <Select
          value={params.year}
          onChange={(value) => {
            setParams({ year: value || String(currentYear) });
            setKey(key + 1);
          }}
          data={yearOptions}
          leftSection={<IconCalendarMonthFilled size={16} />}
          w={120}
        />
      }
      title="Avg. Monthly Delivered"
    >
      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          width={500}
          height={300}
          data={chartData}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
          key={key}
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
