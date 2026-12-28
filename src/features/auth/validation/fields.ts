import * as yup from 'yup';

const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const MOBILE = /^[6-9]\d{9}$/;

export const isEmail = (value: string) => EMAIL.test(value.trim());
export const isMobile = (value: string) => MOBILE.test(value);

export function mobileError(value: string): string | undefined {
  if (!value) {
    return 'Enter your mobile number.';
  }
  if (!/^\d+$/.test(value)) {
    return 'Use digits only.';
  }
  if (value.length !== 10) {
    return 'Mobile number must be 10 digits.';
  }
  if (!MOBILE.test(value)) {
    return 'Mobile number must start with 6, 7, 8 or 9.';
  }
}

export const email = yup
  .string()
  .trim()
  .required('Enter your email address.')
  .matches(EMAIL, 'Enter a valid email address, like name@hospital.com.');

export const password = yup
  .string()
  .required('Enter your password.')
  .min(8, 'Password must be at least 8 characters.');

export const mobile = yup
  .string()
  .default('')
  .test('mobile', (value, context) => {
    const message = mobileError(value);
    return message ? context.createError({ message }) : true;
  });

export const identifier = yup
  .string()
  .trim()
  .required('Enter your email or phone number.')
  .test('identifier', (value, context) => {
    const isPhone = /^[\d+\s-]+$/.test(value);
    const message = isPhone
      ? mobileError(value)
      : !isEmail(value) && 'Enter a valid email address, like name@hospital.com.';
    return message ? context.createError({ message }) : true;
  });
