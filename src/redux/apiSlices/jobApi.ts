import { createApi } from '@reduxjs/toolkit/query/react';
import { gql } from 'graphql-request';
import { authorizedQuery, str } from '../baseQuery';

type Branch = {
  id: string;
  jobLocation: { hospitalName: string | null; branchName: string | null } | null;
};

type ServerCredit = {
  creditLimit: number | null;
  utilizedLimit: number | null;
  creditThresholdPercent: number | null;
};

/** How much of a branch's credit can still be used. */
export type Credit = {
  limit: number | null;
  used: number;
  /** How far over the limit the branch may go, in percent. */
  allowedOverrun: number;
};

export type JobCost = {
  charges: number;
  fee: number;
  feePercent: number;
  tax: number;
  total: number;
};

type ServerCost = {
  hospital: number;
  margin: number;
  gst: number;
  total: number;
  marginPercentage: number;
};

type CostRequest = {
  /** Branch, department and the other choices from step 1. */
  choices: Record<string, string>;
  jobs: {
    rate: number;
    applicants: number;
    hours: number;
    startTime: string;
    endTime: string;
  }[];
};

type Department = {
  id: string;
  departmentType: { id: string; name: string } | null;
};

/** One row of a dropdown: the server id and the text to show. */
export type Option = { value: string; label: string };

export type Poc = Option & { hint: string; name: string; email: string; phone: string };

export const toPoc = (name: string, email: string, phone: string, id = email): Poc => ({
  value: email.toLowerCase() || `user-${id}`,
  label: name,
  hint: [email, phone].filter(Boolean).join(' · '),
  name,
  email,
  phone,
});

export type BranchStatus = {
  branchActivate: boolean | null;
  shiftApprovedBufferDays: boolean | null;
  exchaustUtilizedLimit: boolean | null;
  paymentDueDatePending: boolean | null;
  amountPending: number | null;
};

type StandardDescription = {
  profession: string | null;
  experience: string | null;
  specialization: string | null;
  description: string | null;
};

/** A job posted before, used to fill the form again. */
export type PostedJob = {
  id: string;
  code: string | null;
  createdAt: string | null;
  timingsType: 'CONSEQUTIVE' | 'NON_CONSEQUTIVE' | 'RANDOM' | null;
  branch: Branch | null;
  department: Department | null;
  candidateType: Named | null;
  qualification: Named | null;
  specialization: Named | null;
  numExperience: Named | null;
  additionalSkill: (Named | null)[] | null;
  maxRate: number | null;
  numberOfJobs: number | null;
  shiftHours: number | null;
  campDuty: boolean | null;
  jobDescription: string | null;
  contactDetail: {
    contactPerson: string | null;
    email: string | null;
    phone: string | null;
  } | null;
  isFood: boolean | null;
  isAccommodation: boolean | null;
  isTransport: boolean | null;
  others: string | null;
};

type Named = { id: string; name: string };

export const branchLabel = (branch: Branch | null) =>
  branch?.jobLocation?.branchName ||
  branch?.jobLocation?.hospitalName ||
  'Unnamed branch';

/** One job to post. The server takes each date and time group separately. */
export type NewJob = {
  /** Branch, department and the other choices from step 1. */
  choices: Record<string, string>;
  skills: string[];
  rate: number;
  applicants: number;
  hours: number;
  campDuty: boolean;
  description: string;
  timing: {
    type: 'CONSECUTIVE' | 'NON_CONSECUTIVE';
    start: string;
    end: string;
    startTime: string;
    endTime: string;
    /** "MONDAY" and so on. Empty for a one day job. */
    weekdays: string[];
  };
  contact: { name: string; email: string; phone: string };
  isFood: boolean;
  isTransport: boolean;
  isAccommodation: boolean;
  others: string;
};

export type CreatedJob = { id: string; code: string | null };

const args = (values: Record<string, string>) =>
  Object.entries(values)
    .map(([key, value]) => `${key}: ${str(value)}`)
    .join(', ');

export const jobApi = createApi({
  reducerPath: 'jobApi',
  baseQuery: authorizedQuery,
  tagTypes: ['Skill', 'Poc'],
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
      branches: builder.query<Option[], void>({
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
          res.withAuth.listMiniJobBranches.map(branch => ({
            value: branch.id,
            label: branchLabel(branch),
          })),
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

      // The lowest hourly rate for these choices. No value means no minimum.
      minRate: builder.query<
        number,
        Chosen<
          | 'branch'
          | 'department'
          | 'profession'
          | 'qualification'
          | 'specialization'
          | 'experience'
        >
      >({
        query: values => token =>
          gql`
          query {
            withAuth(token: ${token}) {
              getMiniJobRate(${args(values)})
            }
          }
        `,
        transformResponse: (res: { withAuth: { getMiniJobRate: number | null } }) =>
          res.withAuth.getMiniJobRate ?? 0,
      }),

      professionHours: builder.query<{ minHours: number; maxHours: number }, string>({
        // "profesionalId" is how the server spells it.
        query: professionId => token =>
          gql`
          query {
            withAuth(token: ${token}) {
              getProfessionalHour(profesionalId: ${str(professionId)}) {
                minimumHour
                maximumHour
              }
            }
          }
        `,
        transformResponse: (res: {
          withAuth: {
            getProfessionalHour: {
              minimumHour: number | null;
              maximumHour: number | null;
            } | null;
          };
        }) => ({
          minHours: res.withAuth.getProfessionalHour?.minimumHour ?? 1,
          maxHours: res.withAuth.getProfessionalHour?.maximumHour ?? 24,
        }),
      }),

      branchStatus: builder.query<BranchStatus, string>({
        query: branchId => token =>
          gql`
          query {
            withAuth(token: ${token}) {
              listMiniJobByBranchID(branchId: ${str(branchId)}) {
                branchActivate
                shiftApprovedBufferDays
                exchaustUtilizedLimit
                paymentDueDatePending
                amountPending
              }
            }
          }
        `,
        transformResponse: (res: { withAuth: { listMiniJobByBranchID: BranchStatus } }) =>
          res.withAuth.listMiniJobByBranchID,
      }),

      organizationUsers: builder.query<Poc[], void>({
        providesTags: ['Poc'],
        query: () => token =>
          gql`
          query {
            withAuth(token: ${token}) {
              listOrganizationUsers {
                id
                name
                email
                contact
              }
            }
          }
        `,
        transformResponse: (res: {
          withAuth: {
            listOrganizationUsers: {
              id: string;
              name: string | null;
              email: string | null;
              contact: string | null;
            }[];
          };
        }) =>
          res.withAuth.listOrganizationUsers.map(({ id, name, email, contact }) =>
            toPoc(name || email || 'Unnamed', email ?? '', contact ?? '', id),
          ),
      }),

      createPoc: builder.mutation<boolean, Chosen<'name' | 'email' | 'phone'>>({
        query: values => token =>
          gql`
          mutation {
            mutationWithAuth(token: ${token}) {
              fabricate {
                createPOC(${args(values)})
              }
            }
          }
        `,
        transformResponse: (res: {
          mutationWithAuth: { fabricate: { createPOC: boolean | null } };
        }) => !!res.mutationWithAuth.fabricate.createPOC,
        invalidatesTags: (created = false) => (created ? ['Poc'] : []),
      }),

      // The website's ready-made descriptions, matched by name.
      standardDescriptions: builder.query<StandardDescription[], void>({
        query: () => token =>
          gql`
          query {
            withAuth(token: ${token}) {
              listJobDescription {
                profession
                experience
                specialization
                description
              }
            }
          }
        `,
        transformResponse: (res: {
          withAuth: { listJobDescription: StandardDescription[] };
        }) => res.withAuth.listJobDescription,
      }),

      // Written by AI on the server.
      generateDescription: builder.query<
        string,
        Chosen<
          'department' | 'profession' | 'qualification' | 'specialization' | 'experience'
        >
      >({
        query: values => token =>
          gql`
          query {
            withAuth(token: ${token}) {
              generateJD(${args(values)}) {
                jobDescription
              }
            }
          }
        `,
        transformResponse: (res: {
          withAuth: { generateJD: { jobDescription: string | null } | null };
        }) => res.withAuth.generateJD?.jobDescription ?? '',
      }),

      // One request that prices every job, then adds them up.
      jobCost: builder.query<JobCost, CostRequest>({
        query:
          ({ choices, jobs }) =>
          token =>
            gql`
          query {
            withAuth(token: ${token}) {
              ${jobs
                .map(
                  (job, index) => `job${index}: getMiniJobCostV1(
                    ${args(choices)},
                    maxRate: ${job.rate},
                    applicants: ${job.applicants},
                    days: 1,
                    startTime: ${str(job.startTime)},
                    endTime: ${str(job.endTime)},
                    duration: ${job.hours}
                  ) { hospital margin gst total marginPercentage }`,
                )
                .join('\n')}
            }
          }
        `,
        transformResponse: (res: { withAuth: Record<string, ServerCost> }) =>
          Object.values(res.withAuth).reduce<JobCost>(
            (sum, cost) => ({
              charges: sum.charges + cost.hospital,
              fee: sum.fee + cost.margin,
              // The website shows the last job's percentage.
              feePercent: cost.marginPercentage,
              tax: sum.tax + cost.gst,
              total: sum.total + cost.total,
            }),
            { charges: 0, fee: 0, feePercent: 0, tax: 0, total: 0 },
          ),
      }),

      // Newest first. The server has no paging for this list.
      postedJobs: builder.query<PostedJob[], void>({
        query: () => token =>
          gql`
          query {
            withAuth(token: ${token}) {
              listPostedJobs {
                id
                code
                createdAt
                timingsType
                branch { id jobLocation { hospitalName branchName } }
                department { id departmentType { id name } }
                candidateType { id name }
                qualification { id name }
                specialization { id name }
                numExperience { id name }
                additionalSkill { id name }
                maxRate
                numberOfJobs
                shiftHours
                campDuty
                jobDescription
                contactDetail { contactPerson email phone }
                isFood
                isAccommodation
                isTransport
                others
              }
            }
          }
        `,
        transformResponse: (res: { withAuth: { listPostedJobs: PostedJob[] } }) =>
          [...res.withAuth.listPostedJobs].sort(
            (a, b) => Number(b.createdAt) - Number(a.createdAt),
          ),
      }),

      // Creates a real job that professionals can see.
      postJob: builder.mutation<CreatedJob, NewJob>({
        query:
          ({ choices, skills, timing, contact, ...job }) =>
          token =>
            gql`
          mutation {
            mutationWithAuth(token: ${token}) {
              fabricate {
                postMiniJobV1(
                  ${args(choices)},
                  additionalSkill: ${JSON.stringify(skills)},
                  maxRate: ${job.rate},
                  applicants: ${job.applicants},
                  duration: ${job.hours},
                  campDuty: ${job.campDuty},
                  description: ${str(job.description)},
                  timing: {
                    type: ${timing.type},
                    start: ${str(timing.start)},
                    end: ${str(timing.end)},
                    startTime: ${str(timing.startTime)},
                    endTime: ${str(timing.endTime)},
                    weekdays: [${timing.weekdays.join(', ')}]
                  },
                  contact: {
                    contactPerson: ${str(contact.name)},
                    email: ${str(contact.email)},
                    phone: ${str(contact.phone)}
                  },
                  isFood: ${job.isFood},
                  isTransport: ${job.isTransport},
                  isAccommodation: ${job.isAccommodation},
                  others: ${str(job.others)}
                ) {
                  id
                  code
                }
              }
            }
          }
        `,
        transformResponse: (res: {
          mutationWithAuth: { fabricate: { postMiniJobV1: CreatedJob } };
        }) => res.mutationWithAuth.fabricate.postMiniJobV1,
      }),

      // Credit of one branch. Read through its departments, so that a problem
      // with another branch's numbers cannot break it.
      branchCredit: builder.query<Credit | null, string>({
        query: branchId => token =>
          gql`
          query {
            withAuth(token: ${token}) {
              listMiniJobDepartments(branch: ${str(branchId)}) {
                branch {
                  creditLimit
                  utilizedLimit
                  creditThresholdPercent
                }
              }
            }
          }
        `,
        transformResponse: (res: {
          withAuth: { listMiniJobDepartments: { branch: ServerCredit | null }[] };
        }) => {
          const branch = res.withAuth.listMiniJobDepartments[0]?.branch;
          return branch
            ? {
                limit: branch.creditLimit,
                used: branch.utilizedLimit ?? 0,
                allowedOverrun: branch.creditThresholdPercent ?? 0,
              }
            : null;
        },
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
  useMinRateQuery,
  useProfessionHoursQuery,
  useLazyBranchStatusQuery,
  useOrganizationUsersQuery,
  useCreatePocMutation,
  useStandardDescriptionsQuery,
  useLazyGenerateDescriptionQuery,
  useJobCostQuery,
  useLazyBranchCreditQuery,
  usePostedJobsQuery,
  usePostJobMutation,
  useLazyOrganizationUsersQuery,
  useLazySkillsQuery,
} = jobApi;
