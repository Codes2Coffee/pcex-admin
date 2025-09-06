import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
} from 'react';
import {
  GoogleMap,
  useLoadScript,
  Autocomplete,
  MarkerF,
} from '@react-google-maps/api';
import {
  TextInput,
  Button,
  Grid,
  Paper,
  Text,
  Stack,
  Group,
} from '@mantine/core';
import {
  IconCurrentLocation,
  IconMapPin,
  IconSearch,
  IconX,
} from '@tabler/icons-react';
import { errorNotification } from '@/helpers/notification';
import { LIBRARIES } from '@/utils/constants';

const env = import.meta.env;

// Static libraries array to prevent LoadScript reload warning

// Define the props for the component
interface LocationPickerProps {
  onLocationSelect: (lat: number, lng: number) => void;
  latLng?: { lat: number; lng: number };
  label?: string;
  placeholder?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  clearable?: boolean;
}

// Map container style
const mapContainerStyle = {
  width: '100%',
  height: '400px',
  borderRadius: '8px',
};

// Default center for the map (Manila, Philippines)
const defaultCenter = {
  lat: 14.5995,
  lng: 120.9842,
};

const LocationPicker: React.FC<LocationPickerProps> = ({
  onLocationSelect,
  latLng,
  label = 'Select Location',
  placeholder = 'Search for a location',
  required = false,
  error,
  disabled = false,
  clearable = false,
}) => {
  const [selectedLocation, setSelectedLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(latLng || null);
  const [autocomplete, setAutocomplete] =
    useState<google.maps.places.Autocomplete | null>(null);
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState<string>('');
  const mapRef = useRef<google.maps.Map | null>(null);
  const autocompleteRef = useRef<HTMLInputElement | null>(null);

  // Load the Google Maps script with static libraries array
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: env.VITE_GOOGLE_MAP_API_KEY,
    libraries: LIBRARIES,
  });

  // Set initial values if latLng prop is provided
  useEffect(() => {
    console.log('LocationPicker received latLng:', latLng); // Debug log
    if (latLng) {
      setSelectedLocation(latLng);
      reverseGeocode(latLng);
    } else {
      setSelectedLocation(null);
      setAddress('');
    }
  }, [latLng]);

  // Handle map click to set a marker
  const handleMapClick = useCallback(
    (event: google.maps.MapMouseEvent) => {
      if (event.latLng) {
        const lat = event.latLng.lat();
        const lng = event.latLng.lng();
        setSelectedLocation({ lat, lng });
        onLocationSelect(lat, lng);
        reverseGeocode({ lat, lng });
      }
    },
    [onLocationSelect],
  );

  const handleMarkerDragEnd = useCallback(
    (event: google.maps.MapMouseEvent) => {
      if (event.latLng) {
        const lat = event.latLng.lat();
        const lng = event.latLng.lng();
        setSelectedLocation({ lat, lng });
        onLocationSelect(lat, lng);
        reverseGeocode({ lat, lng });
      }
    },
    [onLocationSelect],
  );

  // Handle place selection from Autocomplete
  const onPlaceChanged = useCallback(() => {
    if (autocomplete) {
      const place = autocomplete.getPlace();
      const location = place.geometry?.location;
      if (location) {
        const lat = location.lat();
        const lng = location.lng();
        setSelectedLocation({ lat, lng });
        onLocationSelect(lat, lng);
        setAddress(place.formatted_address || '');

        // Pan map to selected location
        if (mapRef.current) {
          mapRef.current.panTo({ lat, lng });
          mapRef.current.setZoom(15);
        }
      }
    }
  }, [autocomplete, onLocationSelect]);

  const reverseGeocode = useCallback(
    async (location: { lat: number; lng: number }) => {
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ location }, (results, status) => {
        if (status === 'OK' && results?.[0]) {
          setAddress(results[0].formatted_address);
        }
      });
    },
    [],
  );

  // Handle current location button click
  const handleCurrentLocation = useCallback(() => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setSelectedLocation({ lat, lng });
          onLocationSelect(lat, lng);
          reverseGeocode({ lat, lng });
          setLoading(false);

          // Pan map to current location
          if (mapRef.current) {
            mapRef.current.panTo({ lat, lng });
            mapRef.current.setZoom(15);
          }
        },
        (error) => {
          console.error('Error getting current location:', error);
          errorNotification(`Error getting current location: ${error.message}`);
          setLoading(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        },
      );
    } else {
      console.error('Geolocation is not supported by this browser.');
      errorNotification('Geolocation is not supported by this browser.');
      setLoading(false);
    }
  }, [onLocationSelect, reverseGeocode]);

  // Handle clearing the selected location
  const handleClearLocation = useCallback(() => {
    setSelectedLocation(null);
    setAddress('');
    onLocationSelect(0, 0); // Reset to default coordinates
  }, [onLocationSelect]);

  // Memoized map options for better performance
  const mapOptions = useMemo(
    () => ({
      disableDefaultUI: false,
      zoomControl: true,
      streetViewControl: false,
      mapTypeControl: false,
      fullscreenControl: true,
    }),
    [],
  );

  if (loadError) {
    return (
      <Paper p="md" withBorder>
        <Text c="red" ta="center">
          Error loading maps. Please check your internet connection and try
          again.
        </Text>
      </Paper>
    );
  }

  if (!isLoaded) {
    return (
      <Paper p="md" withBorder>
        <Text ta="center">Loading Maps...</Text>
      </Paper>
    );
  }

  return (
    <Stack gap="md">
      {/* Header */}
      <Group justify="space-between" align="center">
        <Text fw={500} size="sm">
          {label}
          {required && (
            <Text span c="red">
              {' '}
              *
            </Text>
          )}
        </Text>
        <Group gap="xs">
          {selectedLocation && (
            <Text size="xs" c="dimmed">
              <IconMapPin size={12} style={{ marginRight: 4 }} />
              Location selected
            </Text>
          )}
          {clearable && selectedLocation && (
            <Button
              variant="subtle"
              color="red"
              size="xs"
              leftSection={<IconX size={12} />}
              onClick={handleClearLocation}
              disabled={disabled}
            >
              Clear
            </Button>
          )}
        </Group>
      </Group>

      {/* Search Box */}
      <Paper withBorder p="sm">
        <Grid align="center" gutter="sm">
          <Grid.Col span={9}>
            <Autocomplete
              onLoad={(autocomplete) => setAutocomplete(autocomplete)}
              onPlaceChanged={onPlaceChanged}
              options={{
                types: ['establishment', 'geocode'],
                componentRestrictions: { country: 'ph' }, // Restrict to Philippines
              }}
            >
              <TextInput
                ref={autocompleteRef}
                placeholder={placeholder}
                value={address}
                onChange={(event) => {
                  setAddress(event.currentTarget.value);
                }}
                leftSection={<IconSearch size={16} />}
                disabled={disabled}
                error={error}
                styles={{
                  input: {
                    fontSize: '14px',
                    border: 'none',
                    boxShadow: 'none',
                    '&:focus': {
                      border: 'none',
                      boxShadow: 'none',
                    },
                  },
                }}
              />
            </Autocomplete>
          </Grid.Col>
          <Grid.Col span={3}>
            <Button
              onClick={handleCurrentLocation}
              fullWidth
              variant="light"
              color="phBlue.9"
              leftSection={<IconCurrentLocation size={16} />}
              loading={loading}
              disabled={disabled}
              size="sm"
            >
              Current
            </Button>
          </Grid.Col>
        </Grid>
      </Paper>

      {/* Map */}
      <Paper withBorder radius="md">
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          zoom={selectedLocation ? 15 : 10}
          center={selectedLocation || defaultCenter}
          onClick={handleMapClick}
          onLoad={(map) => {
            mapRef.current = map;
          }}
          options={mapOptions}
        >
          {selectedLocation && (
            <MarkerF
              position={selectedLocation}
              draggable={!disabled}
              onDragEnd={handleMarkerDragEnd}
              title="Selected Location"
            />
          )}
        </GoogleMap>
      </Paper>

      {/* Instructions */}
      <Text size="xs" c="dimmed" ta="center">
        Click on the map or search for a location to select it
      </Text>
    </Stack>
  );
};

export default LocationPicker;
