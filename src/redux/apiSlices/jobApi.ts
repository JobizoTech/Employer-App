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

/** One row of a dropdown: the server id and the text to show. */
export type Option = { value: string; label: string };

// Arguments as they are written in a query: branch: "1", department: "2"
const args = (values: Record<string, string>) =>
  Object.entries(values)
    .map(([key, value]) => `${key}: ${str(value)}`)
    .join(', ');

export const jobApi = createApi({
  reducerPath: 'jobApi',
  baseQuery: authorizedQuery,
  tagTypes: ['Skill'],
  endpoints: builder => {
    // For the lists that are just an id and a name.
    const lookup = <Arg extends Record<string, string>>(
      operation: string,
      tags: 'Skill'[] = [],
    ) =>
      builder.query<Option[], Arg>({
        providesTags: tags,
        query: values => token =>
          gql`
          query {
            withAuth(token: ${token}) {
              ${operation}(${args(values)}) {
                id
                name
              }
            }
          }
        `,
        transformResponse: (res: {
          withAuth: Record<string, { id: string; name: string }[]>;
        }) => res.withAuth[operation].map(({ id, name }) => ({ value: id, label: name })),
      });

    type Chosen<Keys extends string> = Record<Keys, string>;

    return {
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

      departments: builder.query<(Option & { typeId: string })[], { branch: string }>({
        query: values => token =>
          gql`
        query {
          withAuth(token: ${token}) {
            listMiniJobDepartments(${args(values)}) {
              id
              departmentType {
                id
                name
              }
            }
          }
        }
      `,
        transformResponse: (res: {
          withAuth: { listMiniJobDepartments: Department[] };
        }) =>
          res.withAuth.listMiniJobDepartments.map(({ id, departmentType }) => ({
            value: id,
            label: departmentType?.name ?? 'Unnamed department',
            // Needed later to load skills.
            typeId: departmentType?.id ?? '',
          })),
      }),

      professions: lookup<Chosen<'branch' | 'department'>>('listMiniJobProfessions'),
      qualifications: lookup<Chosen<'branch' | 'department' | 'profession'>>(
        'listMiniJobQualifications',
      ),
      specializations: lookup<
        Chosen<'branch' | 'department' | 'profession' | 'qualification'>
      >('listMiniJobSpecializations'),
      experiences: lookup<
        Chosen<
          'branch' | 'department' | 'profession' | 'qualification' | 'specialization'
        >
      >('listMiniJobExperiences'),
      skills: lookup<Chosen<'departmentType' | 'professionalType'>>('listMiniJobSkills', [
        'Skill',
      ]),

      // Saved on the server for this department type and profession.
      createSkill: builder.mutation<
        Option,
        Chosen<'name' | 'department' | 'professionalType'>
      >({
        query: values => token =>
          gql`
          mutation {
            mutationWithAuth(token: ${token}) {
              fabricate {
                createAdditionalSkill(${args(values)}) {
                  id
                  name
                }
              }
            }
          }
        `,
        transformResponse: (res: {
          mutationWithAuth: {
            fabricate: { createAdditionalSkill: { id: string; name: string } };
          };
        }) => {
          const { id, name } = res.mutationWithAuth.fabricate.createAdditionalSkill;
          return { value: id, label: name };
        },
        invalidatesTags: ['Skill'],
      }),
    };
  },
});

export const {
  useBranchesQuery,
  useDepartmentsQuery,
  useProfessionsQuery,
  useQualificationsQuery,
  useSpecializationsQuery,
  useExperiencesQuery,
  useSkillsQuery,
  useCreateSkillMutation,
} = jobApi;
