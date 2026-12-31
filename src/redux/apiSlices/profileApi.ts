import { createApi } from '@reduxjs/toolkit/query/react';
import { gql } from 'graphql-request';
import { authorizedQuery, str } from '../baseQuery';

export type Profile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  photo: string | null;
  role: string;
  company: string;
};

type ServerUser = {
  id: string;
  name: { full: string | null } | null;
  avatar: { url: string | null } | null;
  emails: { address: string | null }[] | null;
  phoneNumbers: { number: string | null }[] | null;
  profile: { organization: { role: string | null } | null } | null;
  organizations:
    | {
        role: { name: string | null } | null;
        organization: { name: string | null } | null;
      }[]
    | null;
};

type StoredFile = {
  location: string | null;
  fileName: string;
  uri: string;
  bucket: string;
  region: string;
  mimeType: string;
  secureUrl: string;
  url: string;
  cdnUrl: string | null;
};

export type Photo = {
  userId: string;
  /** Where the picked picture is on the phone. */
  uri: string;
  mimeType: 'image/jpeg' | 'image/png';
};

// Numbers with a country code are shown with "+".
const toPhone = (number: string) => (number.length > 10 ? `+${number}` : number);

const toProfile = (user: ServerUser): Profile => {
  const access = user.organizations?.[0];
  return {
    id: user.id,
    name: user.name?.full ?? '',
    email: user.emails?.[0]?.address ?? '',
    phone: toPhone(user.phoneNumbers?.[0]?.number ?? ''),
    // The server gives "http" links, which iOS and Android refuse to load.
    photo: user.avatar?.url?.replace(/^http:/, 'https:') || null,
    role: user.profile?.organization?.role || access?.role?.name || '',
    company: access?.organization?.name ?? '',
  };
};

export const profileApi = createApi({
  reducerPath: 'profileApi',
  baseQuery: authorizedQuery,
  tagTypes: ['Profile'],
  endpoints: builder => ({
    profile: builder.query<Profile, void>({
      providesTags: ['Profile'],
      query: () => token =>
        gql`
          query {
            withAuth(token: ${token}) {
              userDetails {
                id
                name { full }
                avatar { url }
                emails { address }
                phoneNumbers { number }
                profile { organization { role } }
                organizations {
                  role { name }
                  organization { name }
                }
              }
            }
          }
        `,
      transformResponse: (res: { withAuth: { userDetails: ServerUser } }) =>
        toProfile(res.withAuth.userDetails),
    }),

    // Three steps: get an upload link, send the file there, save it on the user.
    updatePhoto: builder.mutation<null, Photo>({
      invalidatesTags: ['Profile'],
      async queryFn({ userId, uri, mimeType }, _api, _extra, baseQuery) {
        const extension = mimeType === 'image/png' ? 'png' : 'jpg';
        // A unique name, so one upload never replaces another.
        const fileName = `${userId}-${Date.now()}.${extension}`;
        const link = await baseQuery(
          () => gql`
            query {
              getSignedUrl(filename: ${str(fileName)}) {
                location fileName uri bucket region mimeType secureUrl url cdnUrl
              }
            }
          `,
        );
        if (link.error) {
          return { error: link.error };
        }
        const file = (link.data as { getSignedUrl: StoredFile }).getSignedUrl;

        try {
          const picture = await (await fetch(uri)).blob();
          const sent = await fetch(file.secureUrl, {
            method: 'PUT',
            headers: { 'Content-Type': mimeType },
            body: picture,
          });
          if (!sent.ok) {
            return { error: { message: `Upload failed (${sent.status}).` } };
          }
        } catch {
          return { error: { message: 'Upload failed. Check your internet.' } };
        }

        const saved = await baseQuery(
          token => gql`
            mutation {
              mutationWithAuth(token: ${token}) {
                update {
                  updateUser(
                    id: ${str(userId)}
                    avatar: {
                      location: ${file.location || 'AWS_S3'}
                      fileName: ${str(file.fileName)}
                      uri: ${str(file.uri)}
                      bucket: ${str(file.bucket)}
                      region: ${str(file.region)}
                      mimeType: ${str(mimeType)}
                      secureUrl: ${str(file.secureUrl)}
                      url: ${str(file.url)}
                      isSecured: true
                      cdnUrl: ${str(file.cdnUrl ?? '')}
                    }
                  ) { id }
                }
              }
            }
          `,
        );
        return saved.error ? { error: saved.error } : { data: null };
      },
    }),
  }),
});

export const { useProfileQuery, useUpdatePhotoMutation } = profileApi;
