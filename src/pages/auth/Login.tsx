import {
  Anchor,
  Box,
  Flex,
  Image,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { FunctionComponent, useState } from 'react';
import Truck from '../../assets/png/login-truck.png';
import LoginLogo from '@/assets/svg/login-logo.svg';
import { useForm } from '@mantine/form';
import { useMediaQuery } from '@mantine/hooks';
import { useAuth } from '@/components/AuthProvider';
import BlueButton from '@/components/BlueButton';

// interface ILoginProps {}

const Login: FunctionComponent = () => {
  const matches = useMediaQuery('(max-width: 700px)');
  const [loading, setLoading] = useState(false);
  const { handleLogin } = useAuth();
  const form = useForm({
    initialValues: {
      email: '',
      password: '',
    },
    validate: {
      email: (value: any) => (/^\S+@\S+$/.test(value) ? null : 'Invalid email'),
    },
  });
  const handleSubmit = async (values: any) => {
    console.log(values);
    setLoading(true);
    try {
      await handleLogin({ email: values.email, password: values.password });
    } catch (error) {
      console.log('LOGIN ERROR: ', error);
    } finally {
      setLoading(false);
    }
  };
  //
  return (
    <div style={{ height: '100vh' }}>
      <Flex h={'100%'} w={'100%'} align={'center'} justify={'center'}>
        <Box
          style={{
            zIndex: 1,
            position: 'absolute',
            backdropFilter: 'blur(10px)',
            filter: 'blur(10px)',
            padding: '20px',
            borderRadius: '8px',
            height: '100%',
            width: '100%',
            backgroundColor: 'rgba(255, 255, 255, 0.5)',
            overflow: 'hidden',
            left: 0,
            top: 0,
          }}
        >
          <Image
            src={Truck}
            alt="Decorative"
            width={50}
            style={{
              position: 'absolute',
              bottom: '10px',
              right: '10px',
              width: '45%',
            }}
          />
        </Box>
        <Box
          py={{ lg: 100, md: 60, sm: 20, xs: 20 }}
          px={{ lg: 150, md: 80, sm: 40, xs: 20 }}
          h={'100%'}
          w={'100%'}
          style={{ zIndex: 10 }}
        >
          <Paper
            shadow="sm"
            h={'100%'}
            w={'100%'}
            radius={'lg'}
            p={0}
            style={{ overflow: 'hidden' }}
          >
            <Flex h={'100%'}>
              {!matches && (
                <Stack
                  align="center"
                  justify="center"
                  h="100%"
                  py={50}
                  bg={'#2E2E35'}
                  w={'50%'}
                >
                  <Text
                    c={'#fff'}
                    style={{
                      fontStyle: 'italic',
                      textAlign: 'center',
                    }}
                    maw={{
                      xl: '40%',
                      lg: '60%',
                      md: '70%',
                      sm: '80%',
                      xs: '90%',
                    }}
                    fw={600}
                    fz={{
                      xl: 50,
                      lg: 40,
                      md: 30,
                      sm: 20,
                      xs: 24,
                    }}
                    lh={{
                      xl: '70px',
                      lg: '60px',
                      md: '50px',
                      sm: '40px',
                      xs: '30px',
                    }}
                  >
                    PRECISION IN CARGO EXCELLENCE
                  </Text>
                  <Flex w={'100%'} justify={'center'}>
                    <Image
                      src={Truck}
                      alt="Decorative truck"
                      w={{
                        base: '100%', // for xs screens
                        sm: '90%', // for sm screens
                        md: '80%', // for md screens
                        lg: '70%', // for lg screens
                        xl: '60%', // for xl screens
                      }}
                      style={{
                        maxWidth: '600px', // absolute maximum size
                        objectFit: 'contain',
                      }}
                    />
                  </Flex>
                </Stack>
              )}

              <Stack
                align="center"
                justify="center"
                h="100%"
                py={50}
                w={matches ? '100%' : '50%'}
              >
                <Image src={LoginLogo} w={300} maw={'90%'} />
                <Text fw={600}>Welcome to PCEx Admin</Text>
                <form
                  style={{ width: '70%' }}
                  onSubmit={(event) =>
                    form.onSubmit(() => handleSubmit(form.values))(event)
                  }
                >
                  <Box w={'100%'}>
                    <TextInput
                      label={'Email'}
                      placeholder="Enter Email Address"
                      {...form.getInputProps('email')}
                      required
                    />
                    <PasswordInput
                      label="Password"
                      placeholder="Enter Password"
                      {...form.getInputProps('password')}
                      required
                      mt={'sm'}
                    />
                    <Flex mt={'sm'} justify={'flex-end'} w={'100%'}>
                      <Anchor
                        size="sm"
                        href="#"
                        underline="hover"
                        c={'phBlue.9'}
                      >
                        Forgot Password
                      </Anchor>
                    </Flex>
                    <BlueButton
                      loading={loading}
                      mt={'md'}
                      w={'100%'}
                      type={'submit'}
                      loaderProps={{ type: 'dots' }}
                    >
                      Login
                    </BlueButton>
                  </Box>
                </form>
              </Stack>
            </Flex>
          </Paper>
        </Box>
      </Flex>
    </div>
  );
};

export default Login;
