import { Image, Tabs } from '@mantine/core';
import DashboardCardWrapper from './CardWrapper';
import PhTemp from '@/assets/svg/ph-temp.svg';

function HeatMap() {
  return (
    <DashboardCardWrapper h={'100%'} blurred title="Top Delivery Source Areas">
      <Tabs defaultValue="week">
        <Tabs.List>
          <Tabs.Tab value="week">Week</Tabs.Tab>
          <Tabs.Tab value="month">Month</Tabs.Tab>
          <Tabs.Tab value="year">Year</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="week">
          <Image src={PhTemp} w={200} />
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
