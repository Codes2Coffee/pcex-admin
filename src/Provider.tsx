import { FunctionComponent, ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createTheme, MantineProvider } from '@mantine/core';
import { BrowserRouter } from 'react-router';
import { Notifications } from '@mantine/notifications';
import { ModalsProvider } from '@mantine/modals';

const queryClient = new QueryClient();

interface IProviderProps {
  children: ReactNode;
}
const theme = createTheme({
  primaryColor: 'orange',
  fontFamily: 'DM Sans',
  components: {
    Button: {
      styles: () => ({
        root: {
          outline: 0,
          // border: 0,
          '&:hover': {
            borderColor: 'transparent',
          },
        },
      }),
    },
  },
});

const Provider: FunctionComponent<IProviderProps> = (props) => {
  return (
    <>
      <QueryClientProvider client={queryClient}>
        <MantineProvider theme={theme}>
          <ModalsProvider>
            <BrowserRouter>
              <Notifications position="bottom-right" limit={5} zIndex={21000} />
              {props.children}
            </BrowserRouter>
          </ModalsProvider>
        </MantineProvider>
      </QueryClientProvider>
    </>
  );
};

export default Provider;
