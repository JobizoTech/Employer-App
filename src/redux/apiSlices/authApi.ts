import { createApi } from '@reduxjs/toolkit/query/react';
import { gql } from 'graphql-request';
import { COUNTRY_CODE } from '@/features/auth/constants';
import type { AccountValues, CompanyValues } from '@/features/auth/validation/schemas';
import type { Session } from '@/shared/session';
import { baseQuery, str } from '../baseQuery';

const DIAL_CODE = COUNTRY_CODE.replace('+', '');

type LoginResult = {
  accessToken: string | null;
  refreshToken: string | null;
  verifyToken: string | null;
  isAdmin: boolean | null;
  name: string | null;
};

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery,
  endpoints: builder => ({
    companyTypes: builder.query<{ value: string; label: string }[], void>({
      query: () => ({
        document: gql`
          query {
            listCompanyType {
              id
              name
            }
          }
        `,
      }),

      transformResponse: (res: { listCompanyType: { id: string; name: string }[] }) =>
        [...new Map(res.listCompanyType.map(type => [type.name, type.id]))]
          .map(([label, value]) => ({ value, label }))
          .sort((a, b) => a.label.localeCompare(b.label)),
    }),

    sendEmailOtp: builder.mutation<string, string>({
      query: email => ({
        document: gql`
          mutation {
            verifyEmail(email: ${str(email)})
          }
        `,
      }),
      transformResponse: (res: { verifyEmail: string }) => res.verifyEmail,
    }),

    sendPhoneOtp: builder.mutation<string, string>({
      query: mobile => ({
        document: gql`
          mutation {
            verifyPhone(contact: { code: ${str(DIAL_CODE)}, mobile: ${str(mobile)} })
          }
        `,
      }),
      transformResponse: (res: { verifyPhone: string }) => res.verifyPhone,
    }),

    verifyOtp: builder.mutation<boolean, { token: string; otp: string }>({
      query: ({ token, otp }) => ({
        document: gql`
          mutation {
            verify(verifyToken: ${str(token)}, otp: ${str(otp)})
          }
        `,
      }),
      transformResponse: (res: { verify: boolean }) => res.verify,
    }),

    registerEmployer: builder.mutation<boolean, AccountValues & CompanyValues>({
      query: values => ({
        document: gql`
          mutation Signup($employerCity: String!) {
            signupHospital(
              salutation: ${values.title}
              name: ${str(values.name)}
              organization: ${str(values.company)}
              email: ${str(values.email.toLowerCase())}
              contact: { code: ${str(DIAL_CODE)}, mobile: ${str(values.mobile)} }
              role: ${str(values.role)}
              companyType: ${str(values.companyType)}
              employerCity: $employerCity
              website: ${str(values.website)}
            )
          }
        `,
        variables: { employerCity: values.employerCity },
      }),
      transformResponse: (res: { signupHospital: boolean }) => res.signupHospital,
    }),

    // Employers must log in with isWeb: true, as on the website.
    loginWithPassword: builder.mutation<
      LoginResult,
      { emailOrPhone: string; password: string }
    >({
      query: ({ emailOrPhone, password }) => ({
        document: gql`
          query {
            loginV1(emailOrPhone: ${str(emailOrPhone)}, password: ${str(
          password,
        )}, isWeb: true) {
              accessToken
              refreshToken
              verifyToken
              isAdmin
              name
            }
          }
        `,
      }),
      transformResponse: (res: { loginV1: LoginResult }) => res.loginV1,
    }),

    sendLoginOtp: builder.mutation<string, { emailOrPhone: string; resend?: boolean }>({
      query: ({ emailOrPhone, resend = false }) => ({
        document: gql`
          query {
            loginWithOtp(emailOrPhone: ${str(
              emailOrPhone,
            )}, resend: ${resend}, isWeb: true)
          }
        `,
      }),
      transformResponse: (res: { loginWithOtp: string }) => res.loginWithOtp,
    }),

    verifyLoginOtp: builder.mutation<Session, { token: string; otp: string }>({
      query: ({ token, otp }) => ({
        document: gql`
          mutation {
            verifyLogin(verifyToken: ${str(token)}, otp: ${str(otp)}) {
              accessToken
              refreshToken
            }
          }
        `,
      }),
      transformResponse: (res: { verifyLogin: Session }) => res.verifyLogin,
    }),

    setNewPassword: builder.mutation<boolean, { token: string; password: string }>({
      query: ({ token, password }) => ({
        document: gql`
          mutation {
            setNewPassword(verifyToken: ${str(token)}, password: ${str(password)})
          }
        `,
      }),
      transformResponse: (res: { setNewPassword: boolean }) => res.setNewPassword,
    }),
  }),
});

export const {
  useCompanyTypesQuery,
  useSendEmailOtpMutation,
  useSendPhoneOtpMutation,
  useVerifyOtpMutation,
  useRegisterEmployerMutation,
  useLoginWithPasswordMutation,
  useSendLoginOtpMutation,
  useVerifyLoginOtpMutation,
  useSetNewPasswordMutation,
} = authApi;
