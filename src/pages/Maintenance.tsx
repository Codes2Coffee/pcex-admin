import { Center, Stack, Title } from "@mantine/core"
import Lottie from "lottie-react"
import maintenance from '@/assets/json/Maintenance web.json'


function Maintenance() {
  return (
    <Center mih={'100vh'} miw={'100vw'}>
      <div style={{ width: 500, height: 500 }}>
        <Stack align="center">
          <Lottie animationData={maintenance} autoPlay loop />
          <Title>PCEX Undergoing Maintenance</Title>
        </Stack>
      </div>
    </Center>
  )
}

export default Maintenance