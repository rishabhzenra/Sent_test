import { useState, useCallback } from 'react';
import * as Location from 'expo-location';
import { Linking, Platform } from 'react-native';

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  altitude: number | null;
  timestamp: string;
}

export interface LocationState {
  data: LocationData | null;
  loading: boolean;
  error: string | null;
}

export const useLocation = () => {
  const [state, setState] = useState<LocationState>({
    data: null,
    loading: false,
    error: null,
  });

  const fetchLocation = useCallback(async (): Promise<LocationData | null> => {
    setState((s) => ({ ...s, loading: true, error: null }));

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setState({ data: null, loading: false, error: 'Location permission denied.' });
        return null;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const data: LocationData = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        accuracy: loc.coords.accuracy,
        altitude: loc.coords.altitude,
        timestamp: new Date(loc.timestamp).toISOString(),
      };

      setState({ data, loading: false, error: null });
      return data;
    } catch (err: any) {
      const msg = err?.message || 'Failed to fetch location.';
      setState({ data: null, loading: false, error: msg });
      return null;
    }
  }, []);

  const openSettings = () => {
    if (Platform.OS === 'ios') {
      Linking.openURL('app-settings:');
    } else {
      Linking.openSettings();
    }
  };

  return { ...state, fetchLocation, openSettings };
};
