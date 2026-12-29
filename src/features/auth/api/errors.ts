import { Alert } from 'react-native';

export class AuthError extends Error {}

const FRIENDLY: Record<string, string> = {
  'Network request failed': 'Could not connect. Check your internet and try again.',
  'Bad token!': 'Your session has expired. Please log out and log in again.',
};

// Server errors from RTK Query arrive as plain `{ message }` objects.
export const errorMessage = (error: unknown) => {
  const isServerError =
    !(error instanceof Error) && !!(error as { message?: string })?.message;
  if (!(error instanceof AuthError || isServerError)) {
    return 'Something went wrong. Please try again.';
  }
  const { message } = error as { message: string };
  return FRIENDLY[message] ?? message;
};

// An unapproved hospital gets a popup; other login errors show under the button.
export function showLoginError(error: unknown, showInline: (message: string) => void) {
  const message = errorMessage(error);
  if (message === 'Hospital not enabled!') {
    Alert.alert('Hospital not set up', 'Please send an email to support@jobizo.com.');
  } else {
    showInline(message);
  }
}
