import { Button, Container, Stack, Title } from '@mantine/core';
import Lottie from 'lottie-react';
import Denied from '../assets/json/denied.json';
import { useNavigate } from 'react-router';

function Accessdenied() {
  const navigate = useNavigate();
  return (
    <Container w={'100%'} h={'80vh'}>
      <Stack w={'100%'} align="center" justify="center" h={'100%'}>
        <Lottie animationData={Denied} autoPlay loop />
        <Title order={1}>Access Denied</Title>
        <Button color="phBlue.9" mt={'lg'} onClick={() => navigate('/')}>
          Back to Home page
        </Button>
      </Stack>
    </Container>
  );
}

export default Accessdenied;
