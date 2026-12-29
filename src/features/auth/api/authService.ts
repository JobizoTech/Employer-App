// Mock implementation. Replace with the GraphQL API; screens depend only on these signatures.
import type { AccountValues, CompanyValues } from '../validation/schemas';

export const DEMO_ACCOUNT = {
  email: 'manjeet.kumar@mjhospitals.example',
  mobile: '9800000001',
};
export const DEMO_OTP = '123456';

export class AuthError extends Error {}

export type Channel = 'email' | 'mobile';

const delay = () => new Promise<void>(resolve => setTimeout(resolve, 300));

const isRegistered = (value: string) => {
  const needle = value.trim().toLowerCase();
  return needle === DEMO_ACCOUNT.email || needle === DEMO_ACCOUNT.mobile;
};

export const authService = {
  // No backend yet, so any correctly formatted login is accepted.
  async loginWithPassword(_email: string, _password: string) {
    await delay();
  },

  async requestLoginOtp(_identifier: string) {
    await delay();
  },

  async requestSignupOtp(channel: Channel, value: string) {
    await delay();
    if (isRegistered(value)) {
      const what = channel === 'email' ? 'email' : 'mobile number';
      throw new AuthError(`This ${what} is already registered. Log in instead.`);
    }
  },

  async verifyOtp(code: string) {
    await delay();
    if (code !== DEMO_OTP) {
      throw new AuthError('That code is not right. Try again.');
    }
  },

  async registerEmployer(_employer: AccountValues & CompanyValues) {
    await delay();
  },
};

export const errorMessage = (error: unknown) =>
  error instanceof AuthError ? error.message : 'Something went wrong. Please try again.';
