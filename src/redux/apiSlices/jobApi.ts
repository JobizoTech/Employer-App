import { createApi } from '@reduxjs/toolkit/query/react';
import { gql } from 'graphql-request';
import { authorizedQuery, str } from '../baseQuery';

type Branch = {
  id: string;
  jobLocation: { hospitalName: string | null; branchName: string | null } | null;
};

type Department = {
  id: string;
  departmentType: { id: string; name: string } | null;
};

export const jobApi = createApi({
  reducerPath: 'jobApi',
  baseQuery: authorizedQuery,
  endpoints: builder => ({
    // The server returns only the branches this employer may post for.
    branches: builder.query<{ value: string; label: string; hint?: string }[], void>({
      query: () => token =>
        gql`
        query {
          withAuth(token: ${token}) {
            listMiniJobBranches {
              id
              jobLocation {
                hospitalName
                branchName
              }
            }
          }
        }
      `,
      transformResponse: (res: { withAuth: { listMiniJobBranches: Branch[] } }) =>
        res.withAuth.listMiniJobBranches.map(({ id, jobLocation }) => {
          const { branchName, hospitalName } = jobLocation ?? {};
          return {
            value: id,
            label: branchName || hospitalName || 'Unnamed branch',
            hint: (branchName && hospitalName) || undefined,
          };
        }),
    }),

    departments: builder.query<
      { value: string; label: string; typeId: string }[],
      string
    >({
      query: branchId => token =>
        gql`
        query {
          withAuth(token: ${token}) {
            listMiniJobDepartments(branch: ${str(branchId)}) {
              id
              departmentType {
                id
                name
              }
            }
          }
        }
      `,
      transformResponse: (res: { withAuth: { listMiniJobDepartments: Department[] } }) =>
        res.withAuth.listMiniJobDepartments.map(({ id, departmentType }) => ({
          value: id,
          label: departmentType?.name ?? 'Unnamed department',
          // Needed later to load skills.
          typeId: departmentType?.id ?? '',
        })),
    }),
  }),
});

export const { useBranchesQuery, useDepartmentsQuery } = jobApi;
