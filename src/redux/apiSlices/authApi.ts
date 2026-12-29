import { createApi } from '@reduxjs/toolkit/query/react';
import { graphqlRequestBaseQuery } from '@rtk-query/graphql-request-base-query';
import { gql } from 'graphql-request';
import { COUNTRY_CODE } from '@/features/auth/constants';
import type { AccountValues, CompanyValues } from '@/features/auth/validation/schemas';
import type { Session } from '@/shared/session';
import { client } from '@/utils/apiClient';

const DIAL_CODE = COUNTRY_CODE.replace('+', '');

// Turns typed text into a safe GraphQL string, so a quote cannot break the query.
const str = (value: string) => JSON.stringify(value);

type LoginResult = {
  accessToken: string | null;
  refreshToken: string | null;
  verifyToken: string | null;
  isAdmin: boolean | null;
  name: string | null;
};

type RequestError = { response?: { errors?: { message: string }[] }; message?: string };

// Keep only the server's own message, e.g. "Email already registered".
const toError = (error: RequestError) => ({
  message:
    error.response?.errors?.[0]?.message ?? error.message ?? 'Something went wrong.',
});

const graphqlQuery = graphqlRequestBaseQuery({ client, customErrors: toError });

// The app can load two copies of graphql-request, and the library then fails to
// recognise its errors and throws them. Catch those here.
const baseQuery: typeof graphqlQuery = async (args, api, extraOptions) => {
  try {
    return await graphqlQuery(args, api, extraOptions);
  } catch (error) {
    return { error: toError(error as RequestError) };
  }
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
