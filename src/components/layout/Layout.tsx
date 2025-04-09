import { AppShell, Stack } from '@mantine/core';
import { ReactNode, useState } from 'react';
import Sidenav from './Sidenav';
import Header from './Header';
import { useSessionStore } from '@/store/sessionStore';
import { DynamicModal } from '../DynamicModal';

interface LayoutProps {
  children: ReactNode;
}

function Layout({ children }: LayoutProps) {
  const [opened, setOpened] = useState(false);
  const { expired, setExpired } = useSessionStore();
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
        {expired && (
          <DynamicModal
            onClose={() => {
              window.location.reload();
              setExpired(false);
            }}
            opened={expired}
            title="Session Expired"
            description="Please login again."
            type="info"
            proceedLabel="Login"
            onProceed={() => {
              window.location.reload();
              setExpired(false);
            }}
          />
        )}
      </AppShell.Main>
    </AppShell>
  );
}

export default Layout;
