import { GraphQLClient } from 'graphql-request';
import { BASE_URL } from '@/config';

// Use the app's own fetch rather than the library's bundled one.
export const client = new GraphQLClient(BASE_URL, {
  fetch: (input: RequestInfo | URL, init?: RequestInit) => fetch(input as string, init),
});
