import { Image, Stack, Tabs } from '@mantine/core';
import DashboardCardWrapper from './CardWrapper';
import PhTemp from '@/assets/svg/ph-temp.svg';

function HeatMap() {
  return (
    <DashboardCardWrapper h={'100%'} blurred title="Top Delivery Source Areas">
      <Tabs defaultValue="week" w={'100%'} h={'100%'}>
        <Tabs.List>
          <Tabs.Tab value="week">Week</Tabs.Tab>
          <Tabs.Tab value="month">Month</Tabs.Tab>
          <Tabs.Tab value="year">Year</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="week" h={'100%'}>
          <Stack h={'100%'} mt={'md'} justify="center">
            <Image h={'100%'} src={PhTemp} w={100} />
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="month">
          <Image src={PhTemp} w={200} />
        </Tabs.Panel>

        <Tabs.Panel value="year">
          <Image src={PhTemp} maw={50} />
        </Tabs.Panel>
      </Tabs>
    </DashboardCardWrapper>
  );
}

export default HeatMap;
