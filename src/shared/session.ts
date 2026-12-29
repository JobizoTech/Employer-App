import * as Keychain from 'react-native-keychain';

export type Session = { accessToken: string; refreshToken: string };

const options = { service: 'com.ifanflex.employer.session' };

// Tokens are secrets, so they go in the Keychain / Keystore, never AsyncStorage.
export async function saveSession(session: Session) {
  await Keychain.setGenericPassword('session', JSON.stringify(session), options);
}

export async function hasSession() {
  try {
    return !!(await Keychain.getGenericPassword(options));
  } catch {
    return false;
  }
}

export async function clearSession() {
  await Keychain.resetGenericPassword(options);
}
