import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  GoogleMap,
  useLoadScript,
  Marker,
  Autocomplete,
} from '@react-google-maps/api';
import { TextInput, Button, Grid } from '@mantine/core';
import { IconCurrentLocation } from '@tabler/icons-react';
import { errorNotification } from '@/helpers/notification';

const env = import.meta.env;

// Define the props for the component
interface LocationPickerProps {
  onLocationSelect: (lat: number, lng: number) => void;
  latLng?: { lat: number; lng: number };
}

// Map container style
const mapContainerStyle = {
  width: '100%',
  height: '400px',
};

// Default center for the map
const defaultCenter = {
  lat: 14.5995, // San Francisco
  lng: 120.9842,
};

const LocationPicker: React.FC<LocationPickerProps> = ({
  onLocationSelect,
  latLng,
}) => {
  const [selectedLocation, setSelectedLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [autocomplete, setAutocomplete] =
    useState<google.maps.places.Autocomplete | null>(null);
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState<string>('');
  const mapRef = useRef<google.maps.Map | null>(null);
  const autocompleteRef = useRef<HTMLInputElement | null>(null);

  // Load the Google Maps script
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: env.VITE_GOOGLE_MAP_API_KEY, // Replace with your API key
    libraries: ['places', 'maps'],
  });

  // Set initial values if latLng prop is provided
  useEffect(() => {
    if (latLng) {
      setSelectedLocation(latLng);
      reverseGeocode(latLng);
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
  const onPlaceChanged = () => {
    if (autocomplete) {
      const place = autocomplete.getPlace();
      const location = place.geometry?.location;
      if (location) {
        const lat = location.lat();
        const lng = location.lng();
        setSelectedLocation({ lat, lng });
        onLocationSelect(lat, lng);
        setAddress(place.formatted_address || '');
      }
    }
  };

  const reverseGeocode = async (location: { lat: number; lng: number }) => {
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ location }, (results, status) => {
      if (status === 'OK' && results?.[0]) {
        setAddress(results[0].formatted_address); // Update address field
      }
    });
  };

  // Handle current location button click
  const handleCurrentLocation = () => {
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
        },
        (error) => {
          console.error('Error getting current location:', error);
          errorNotification(`Error getting current location: ${error}`);
          setLoading(false);
        },
      );
    } else {
      console.error('Geolocation is not supported by this browser.');
      errorNotification('Geolocation is not supported by this browser.');
      setLoading(false);
    }
  };

  if (loadError) return <div>Error loading maps</div>;
  if (!isLoaded) return <div>Loading Maps...</div>;

  return (
    <div>
      {/* Search Box */}
      <Grid w={'100%'} align="center" justify="center" mb={16}>
        <Grid.Col span={9}>
          <div>
            <Autocomplete
              onLoad={(autocomplete) => setAutocomplete(autocomplete)}
              onPlaceChanged={onPlaceChanged}
            >
              <TextInput
                ref={autocompleteRef}
                placeholder="Search for a location"
                value={address}
                onChange={(event) => setAddress(event.currentTarget.value)}
                styles={{
                  input: {
                    width: '100%',
                    fontSize: '16px',
                  },
                }}
              />
            </Autocomplete>
          </div>
        </Grid.Col>
        <Grid.Col span={3}>
          {/* Current Location Button */}
          <Button
            onClick={handleCurrentLocation}
            fullWidth
            variant="light"
            color="phBlue.9"
            leftSection={<IconCurrentLocation />}
            loading={loading}
          >
            Use Current Location
          </Button>
        </Grid.Col>
      </Grid>

      {/* Map */}
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        zoom={10}
        center={selectedLocation || defaultCenter}
        onClick={handleMapClick}
        onLoad={(map) => {
          mapRef.current = map;
        }}
      >
        {selectedLocation && (
          <Marker
            position={selectedLocation}
            draggable={true}
            onDragEnd={handleMarkerDragEnd}
          />
        )}
      </GoogleMap>
    </div>
  );
};

export default LocationPicker;
