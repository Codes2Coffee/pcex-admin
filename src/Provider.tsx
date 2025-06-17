import { FunctionComponent, ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createTheme, MantineProvider, MantineTheme } from '@mantine/core';
import { BrowserRouter } from 'react-router';
import { Notifications } from '@mantine/notifications';
import { ModalsProvider } from '@mantine/modals';
import AuthProvider from './components/AuthProvider';

const queryClient = new QueryClient();

interface IProviderProps {
  children: ReactNode;
}
const theme = createTheme({
  primaryColor: 'red',
  fontFamily: 'DM Sans',
  colors: {
    defaultBlue: [
      '#E6E5F3', // Lightest
      '#CBC9E3',
      '#B1ADD3',
      '#9681C2',
      '#7C65B2', // Main lighter shade
      '#6149A2',
      '#4A3B83',
      '#372D64',
      '#261F44',
      '#05004E', // Darkest
    ],
    phBlue: [
      '#E6E5F3', // Lightest
      '#D4D3EF',
      '#B1B8E6',
      '#8F9CDD',
      '#6C81D4', // Main lighter shade
      '#4A65CB',
      '#374DB5',
      '#26379F',
      '#152189',
      '#0432FF', // Darkest
    ],
    black: [
      '#F5F5F5', // Lightest gray
      '#E0E0E0',
      '#BDBDBD',
      '#9E9E9E',
      '#757575', // Mid-tone gray
      '#616161',
      '#424242',
      '#212121',
      '#121212',
      '#000000', // Black
    ],
  },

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
    TextInput: {
      styles: (theme: MantineTheme) => ({
        label: {
          display: 'flex',
          color: theme.colors.defaultBlue[9],
        },
      }),
      defaultProps: {
        labelProps: { color: 'defaultBlue.9' },
      },
    },
    DateInput: {
      styles: (theme: MantineTheme) => ({
        label: {
          display: 'flex',
          color: theme.colors.defaultBlue[9],
        },
      }),
      defaultProps: {
        labelProps: { color: 'defaultBlue.9' },
      },
    },
    Textarea: {
      styles: (theme: MantineTheme) => ({
        label: {
          display: 'flex',
          color: theme.colors.defaultBlue[9],
        },
      }),
      defaultProps: {
        labelProps: { color: 'defaultBlue.9' },
      },
    },
    Select: {
      styles: (theme: MantineTheme) => ({
        label: {
          display: 'flex',
          color: theme.colors.defaultBlue[9],
        },
      }),
    },
    PasswordInput: {
      styles: (theme: MantineTheme) => ({
        label: {
          display: 'flex',
          color: theme.colors.defaultBlue[9],
        },
      }),
    },
    NumberInput: {
      styles: (theme: MantineTheme) => ({
        label: {
          display: 'flex',
          color: theme.colors.defaultBlue[9],
        },
      }),
    },
    Text: {
      defaultProps: {
        color: 'defaultBlue.9',
      },
    },
    Title: {
      styles: (theme: MantineTheme) => ({
        root: {
          color: theme.colors.defaultBlue[9],
        },
      }),
    },
    Table: {
      styles: () => ({
        td: {
          textAlign: 'left',
        },
      }),
    },
    Tabs: {
      styles: () => ({
        tab: {
          outline: 0,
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
            <AuthProvider>
              <BrowserRouter>
                <Notifications
                  position="bottom-right"
                  limit={5}
                  zIndex={21000}
                />
                {props.children}
              </BrowserRouter>
            </AuthProvider>
          </ModalsProvider>
        </MantineProvider>
      </QueryClientProvider>
    </>
  );
};

export default Provider;
