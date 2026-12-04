import AsyncStorage from '@react-native-async-storage/async-storage';

// GET /users/me and the login response don't include date_of_birth, so the date the user
// entered at sign-up or saved on My info is remembered on the device, per user.
const key = (userId: string) => `date_of_birth:${userId}`;

export const getStoredDateOfBirth = (userId: string) => AsyncStorage.getItem(key(userId));
export const storeDateOfBirth = (userId: string, dateOfBirth: string) =>
  AsyncStorage.setItem(key(userId), dateOfBirth);
