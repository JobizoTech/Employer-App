import type { BaseQueryFn } from '@reduxjs/toolkit/query';
import { graphqlRequestBaseQuery } from '@rtk-query/graphql-request-base-query';
import { getSession } from '@/shared/session';
import { client } from '@/utils/apiClient';

// Turns typed text into a safe GraphQL string, so a quote cannot break the query.
export const str = (value: string) => JSON.stringify(value);

type RequestError = { response?: { errors?: { message: string }[] }; message?: string };

// Keep only the server's own message, e.g. "Email already registered".
const toError = (error: RequestError) => ({
  message:
    error.response?.errors?.[0]?.message ?? error.message ?? 'Something went wrong.',
  // No answer from the server itself, so a write may or may not have happened.
  noReply: !error.response?.errors?.length,
});

const graphqlQuery = graphqlRequestBaseQuery({ client, customErrors: toError });

// The app can load two copies of graphql-request, and the library then fails to
// recognise its errors and throws them. Catch those here.
export const baseQuery: typeof graphqlQuery = async (args, api, extraOptions) => {
  try {
    return await graphqlQuery(args, api, extraOptions);
  } catch (error) {
    return { error: toError(error as RequestError) };
  }
};

/**
 * For APIs that need a logged in user. The endpoint gets the access token,
 * already quoted, and returns the query to send.
 */
export const authorizedQuery: BaseQueryFn<
  (token: string) => string,
  unknown,
  { message: string }
> = async (buildDocument, api, extraOptions) => {
  const session = await getSession();
  if (!session) {
    return { error: { message: 'Please log in again.' } };
  }
  return baseQuery(
    { document: buildDocument(str(session.accessToken)) },
    api,
    extraOptions,
  );
};
