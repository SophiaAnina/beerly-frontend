import Constants from 'expo-constants';
import { Platform } from 'react-native';

const BACKEND_PORT = 3000;

// Metro's hostUri (e.g. "192.168.0.6:8081") holds the dev machine's current LAN IP,
// so the backend address follows the machine automatically when the network changes.
function getDevHost(): string | undefined {
  const hostUri = Constants.expoConfig?.hostUri ?? (Constants as any).expoGoConfig?.debuggerHost;
  return hostUri?.split(':')[0];
}

function resolveApiUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;

  const host = getDevHost();
  if (host) return `http://${host}:${BACKEND_PORT}`;

  // Android emulator's alias for the host machine's localhost
  return `http://${Platform.OS === 'android' ? '10.0.2.2' : 'localhost'}:${BACKEND_PORT}`;
}

export const API_URL = resolveApiUrl();
