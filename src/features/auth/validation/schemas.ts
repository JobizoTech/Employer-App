import * as yup from 'yup';
import { email, identifier, mobile, password } from './fields';

export const passwordLoginSchema = yup.object({ email, password });

export const otpLoginSchema = yup.object({ identifier });

export const otpCodeSchema = yup.object({
  code: yup
    .string()
    .required('Enter the verification code.')
    .matches(/^\d{6}$/, 'Code must be 6 digits.'),
});

export const accountSchema = yup.object({
  title: yup.string().required('Select a title.'),
  name: yup
    .string()
    .trim()
    .required('Enter your full name.')
    .min(2, 'Name must be at least 2 characters.')
    .matches(
      /^[\p{L}\p{M} .'-]+$/u,
      'Name can have letters, spaces, dot, apostrophe and hyphen only.',
    ),
  email,
  mobile,
  terms: yup
    .boolean()
    .required()
    .oneOf([true], 'Accept the Terms and Conditions to continue.'),
});

export const companySchema = yup.object({
  company: yup
    .string()
    .trim()
    .required('Enter your registered company name.')
    .min(3, 'Company name must be at least 3 characters.')
    .matches(/\p{L}/u, 'Enter a valid company name.')
    .matches(/^[\p{L}\p{M}\p{N} &.,'()/-]+$/u, 'Enter a valid company name.'),
  companyType: yup.string().required('Select the type of company.'),
  city: yup.string().required('Select a city from the list.'),
  role: yup
    .string()
    .trim()
    .required('Enter your role.')
    .min(2, 'Role must be at least 2 characters.')
    .matches(/^[\p{L}\p{M} .&/'-]+$/u, 'Role can have letters only.'),
  website: yup
    .string()
    .trim()
    .default('')
    .matches(/^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i, {
      message: 'Enter a valid website, like www.hospital.com.',
      excludeEmptyString: true,
    }),
});

export type AccountValues = yup.InferType<typeof accountSchema>;
export type CompanyValues = yup.InferType<typeof companySchema>;
