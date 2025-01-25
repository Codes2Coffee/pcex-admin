import { Button, Container, Stack } from '@mantine/core';
import Lottie from 'lottie-react';
import NotFound from '../assets/json/not-found.json';
import { useNavigate } from 'react-router';

function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <Container w={'100%'} h={'85vh'}>
      <Stack w={'100%'} align="center" justify="center" h={'100%'}>
        <Lottie animationData={NotFound} autoPlay loop />
        <Button
          size="md"
          color="phBlue.9"
          mt={'lg'}
          onClick={() => navigate('/')}
        >
          Back to Home page
        </Button>
      </Stack>
    </Container>
  );
}

export default NotFoundPage;
