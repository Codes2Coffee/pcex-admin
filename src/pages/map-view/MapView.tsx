import React, { useState, useMemo } from 'react';
import {
  Box,
  Card,
  Flex,
  Slider,
  Text,
  Title,
  Tooltip,
  Paper,
  Group,
  Badge,
  Stack,
  ActionIcon,
  useMantineTheme,
  Divider,
} from '@mantine/core';
import {
  IconInfoCircle,
  IconMapPin,
  IconAdjustments,
} from '@tabler/icons-react';
import {
  GoogleMap,
  Marker,
  Circle,
  useLoadScript,
} from '@react-google-maps/api';

// Mock data - replace with your actual data fetching
const mockHubs: any[] = [
  {
    id: '1',
    name: 'Main Distribution Center',
    address: '123 Logistics Ave, Metro City',
    lat: 14.5995,
    lng: 120.9842,
    capacity: 'Large',
    status: 'active',
    contact: '09123456789',
  },
  {
    id: '2',
    name: 'North Regional Hub',
    address: '456 Northern Blvd, Province',
    lat: 14.6543,
    lng: 121.0678,
    capacity: 'Medium',
    status: 'active',
    contact: '09234567890',
  },
  {
    id: '3',
    name: 'South Logistics Hub',
    address: '789 Southern Highway, Countryside',
    lat: 14.5234,
    lng: 120.9456,
    capacity: 'Small',
    status: 'maintenance',
    contact: '09345678901',
  },
];

const containerStyle = {
  width: '100%',
  height: '70vh',
  borderRadius: '8px',
};

const defaultCenter = {
  lat: 14.5995,
  lng: 120.9842,
};
const env = import.meta.env;

const MapView = () => {
  const theme = useMantineTheme();
  const [radius, setRadius] = useState<number>(2000); // Default 2km radius
  const [selectedHub, setSelectedHub] = useState<any | null>(null);
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: env.VITE_GOOGLE_MAP_API_KEY || '',
  });

  // Memoized map options for performance
  const mapOptions = useMemo(
    () => ({
      disableDefaultUI: true,
      clickableIcons: false,
      styles: [
        {
          featureType: 'poi',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }],
        },
      ],
    }),
    [],
  );

  if (!isLoaded) return <div>Loading map...</div>;

  return (
    <Box p="md">
      <Title order={2} mb="xl">
        Hub Network Map
      </Title>

      <Flex gap="md" direction={{ base: 'column', md: 'row' }}>
        {/* Map Container */}
        <Box style={{ flex: 3 }}>
          <Paper withBorder shadow="sm" p="md" mb="md">
            <Group justify="space-between">
              <Text c="dimmed">
                Showing {mockHubs.length} hubs with {radius / 1000}km coverage
              </Text>
              <Tooltip label="Adjust hub coverage radius">
                <ActionIcon variant="subtle">
                  <IconAdjustments size={20} />
                </ActionIcon>
              </Tooltip>
            </Group>
            <Slider
              value={radius}
              onChange={setRadius}
              min={500}
              max={5000}
              step={100}
              label={(value) => `${value / 1000}km`}
              mt="md"
              mb="sm"
            />
          </Paper>

          <GoogleMap
            mapContainerStyle={containerStyle}
            center={defaultCenter}
            zoom={12}
            options={mapOptions}
          >
            {mockHubs.map((hub) => (
              <React.Fragment key={hub.id}>
                <Marker
                  position={{ lat: hub.lat, lng: hub.lng }}
                  onClick={() => setSelectedHub(hub)}
                  icon={{
                    path: google.maps.SymbolPath.CIRCLE,
                    scale: 8,
                    fillColor:
                      hub.status === 'active'
                        ? theme.colors.green[6]
                        : theme.colors.orange[6],
                    fillOpacity: 1,
                    strokeWeight: 2,
                    strokeColor: 'white',
                  }}
                />
                <Circle
                  center={{ lat: hub.lat, lng: hub.lng }}
                  radius={radius}
                  options={{
                    fillColor:
                      hub.status === 'active'
                        ? theme.colors.green[2]
                        : theme.colors.orange[2],
                    fillOpacity: 0.2,
                    strokeColor:
                      hub.status === 'active'
                        ? theme.colors.green[6]
                        : theme.colors.orange[6],
                    strokeOpacity: 0.8,
                    strokeWeight: 2,
                  }}
                />
              </React.Fragment>
            ))}
          </GoogleMap>
        </Box>

        {/* Hub Details Sidebar */}
        <Box style={{ flex: 1 }}>
          <Paper withBorder shadow="sm" p="md">
            <Title order={4} mb="sm">
              Hub Information
            </Title>

            {selectedHub ? (
              <Stack gap="sm">
                <Group>
                  <IconMapPin color={theme.colors.blue[6]} />
                  <Text fw={700} size="lg">
                    {selectedHub.name}
                  </Text>
                </Group>

                <Text size="sm">{selectedHub.address}</Text>

                <Group gap="xs">
                  <Badge
                    color={selectedHub.status === 'active' ? 'green' : 'orange'}
                    variant="light"
                  >
                    {selectedHub.status}
                  </Badge>
                  <Badge color="blue" variant="light">
                    {selectedHub.capacity}
                  </Badge>
                </Group>

                <Divider my="sm" />

                <Stack gap={4}>
                  <Text size="sm" fw={500}>
                    Contact
                  </Text>
                  <Text size="sm">{selectedHub.contact}</Text>
                </Stack>

                <Stack gap={4}>
                  <Text size="sm" fw={500}>
                    Coverage Radius
                  </Text>
                  <Text size="sm">{radius / 1000} kilometers</Text>
                </Stack>
              </Stack>
            ) : (
              <Card withBorder>
                <Flex direction="column" align="center" gap="sm">
                  <IconInfoCircle size={48} color={theme.colors.gray[5]} />
                  <Text c="dimmed" ta="center">
                    Click on a hub marker to view details
                  </Text>
                </Flex>
              </Card>
            )}
          </Paper>

          {/* All Hubs List */}
          <Paper withBorder shadow="sm" p="md" mt="md">
            <Title order={4} mb="sm">
              All Hubs ({mockHubs.length})
            </Title>
            <Stack gap="sm">
              {mockHubs.map((hub) => (
                <Paper
                  key={hub.id}
                  p="sm"
                  withBorder
                  shadow="xs"
                  style={{
                    cursor: 'pointer',
                    borderLeft: `4px solid ${
                      hub.status === 'active'
                        ? theme.colors.green[6]
                        : theme.colors.orange[6]
                    }`,
                  }}
                  onClick={() => setSelectedHub(hub)}
                >
                  <Text fw={500}>{hub.name}</Text>
                  <Text size="sm" c="dimmed" lineClamp={1}>
                    {hub.address}
                  </Text>
                </Paper>
              ))}
            </Stack>
          </Paper>
        </Box>
      </Flex>
    </Box>
  );
};

export default MapView;
