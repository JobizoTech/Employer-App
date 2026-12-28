import cities from './data/cities.json';

export const COUNTRY_CODE = '+91';
export const OTP_LENGTH = 6;
export const OTP_RESEND_SECONDS = 30;
export const OTP_EXPIRY_SECONDS = 120;
export const OTP_MAX_ATTEMPTS = 3;
export const OTP_MAX_RESENDS = 3;

export const TERMS_URL = 'https://jobizo.com/terms-and-conditions/';

export const TITLE_OPTIONS = ['Mr.', 'Ms.', 'Mrs.', 'Dr.', 'Prof.'].map(value => ({
  value,
  label: value,
}));

export const COMPANY_TYPE_OPTIONS = [
  'Hospital',
  'Clinic',
  'Nursing home',
  'Diagnostic centre',
].map(value => ({ value, label: value }));

export const CITY_OPTIONS = cities.map(([city, state]) => ({
  value: city,
  label: city,
  hint: state,
}));
