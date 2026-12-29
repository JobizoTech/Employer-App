import cities from '@/data/city_list.json';

export const COUNTRY_CODE = '+91';
export const OTP_LENGTH = 4;
export const OTP_RESEND_SECONDS = 30;
export const OTP_EXPIRY_SECONDS = 120;
export const OTP_MAX_ATTEMPTS = 3;
export const OTP_MAX_RESENDS = 3;

export const TERMS_URL = 'https://jobizo.com/terms-and-conditions/';

// Values must match the API's EnumSalutationType.
export const TITLE_OPTIONS = ['Mr', 'Ms', 'Mrs', 'Dr'].map(value => ({
  value,
  label: `${value}.`,
}));

// A-Z, with "Others" always last. The list is copied so the import is not changed.
export const CITY_OPTIONS = [
  ...[...cities].sort((a, b) => a.name.localeCompare(b.name)),
  { id: 0, name: 'Others' },
].map(({ id, name }) => ({ id, value: name, label: name }));
