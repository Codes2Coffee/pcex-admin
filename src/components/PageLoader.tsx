import { useState, useEffect } from 'react';
import { Center, Stack, Text } from '@mantine/core';
import Lottie from 'lottie-react';
import Loading from '../assets/json/paper-loading2.json';

function PageLoader() {
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length < 3 ? prev + '.' : ''));
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <Center mih={'100vh'} miw={'100vw'}>
      <div style={{ width: 300, height: 300 }}>
        <Stack>
          <Lottie animationData={Loading} autoPlay loop />
          <Text size="xl">{`PCEx is Loading${dots}`}</Text>
        </Stack>
      </div>
    </Center>
  );
}

export default PageLoader;
