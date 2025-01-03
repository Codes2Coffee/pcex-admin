import { AppShell, Stack } from '@mantine/core';
import { ReactNode, useState } from 'react';
import Sidenav from './Sidenav';
import Header from './Header';

interface LayoutProps {
  children: ReactNode;
}

function Layout({ children }: LayoutProps) {
  const [opened, setOpened] = useState(false);
  return (
    <AppShell
      navbar={{
        width: 300,
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
      padding="md"
    >
      <AppShell.Header></AppShell.Header>
      <AppShell.Navbar>
        <Sidenav />
      </AppShell.Navbar>
      <AppShell.Main bg={'#F6F8FE'}>
        <Stack p={0} m={0} w={'100%'} h={'100%'}>
          <Header setOpened={setOpened} />
          <div style={{ zIndex: 4 }}>{children}</div>
        </Stack>
      </AppShell.Main>
    </AppShell>
  );
}

export default Layout;
