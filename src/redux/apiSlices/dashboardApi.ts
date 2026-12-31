import { gql } from 'graphql-request';
import { monthName, todayISO } from '@/utils/date';
import { str } from '../baseQuery';
import { jobApi } from './jobApi';

export type DashboardStats = {
  postedJobs: number;
  openJobs: number;
  ongoingJobs: number;
  /** Starting this week or next week. */
  upcomingJobs: number;
  completedJobs: number;
  /** The server's repeat hire rate, which the app shows as the fill rate. */
  fillRate: number;
  /** The last six months of this year, oldest first. */
  monthlyJobs: { month: string; count: number }[];
  professionMix: { label: string; percent: number }[];
  /** Most posted first, five at most. */
  topSpecializations: { name: string; percent: number }[];
};

type ServerStats = {
  totalJobsPostedCount: number | null;
  openJobsCount: number | null;
  ongoingJobsCount: number | null;
  upcomingJobsThisWeekCount: number | null;
  upcomingJobsNextWeekCount: number | null;
  completedJobsCount: number | null;
  repeatHireRate: number | null;
  doctorPercentage: number | null;
  nursePercentage: number | null;
  otherProfessionalPercentage: number | null;
  totalJobsPostedGraph: { month: string | null; count: number | null }[] | null;
  topSpecializationsGraph:
  | { specialization: string | null; percentage: number | null }[]
  | null;
};

const MONTHS_SHOWN = 6;

// The server names months ("Jan" or "January") and leaves out empty ones.
const toMonthlyJobs = (graph: ServerStats['totalJobsPostedGraph']) => {
  const countByMonth = new Map(
    (graph ?? []).map(row => [row.month?.slice(0, 3).toLowerCase(), row.count ?? 0]),
  );
  const monthsSoFar = Number(todayISO().slice(5, 7));
  return Array.from({ length: monthsSoFar }, (_, index) => {
    const month = monthName(index);
    return { month, count: countByMonth.get(month.toLowerCase()) ?? 0 };
  }).slice(-MONTHS_SHOWN);
};

/** The credit of all branches that use credit, added together. */
export type CreditSummary = {
  limit: number;
  used: number;
  left: number;
  /** 0 to 100. */
  usedPercent: number;
};

type ServerBranchCredit = {
  creditLimit: number | null;
  utilizedLimit: number | null;
  isNewBranch: boolean | null;
};

export type PaymentDue = {
  amount: number;
  /** At least one branch has missed its payment date. */
  overdue: boolean;
};

type ServerBranchDue = {
  amountPending: number | null;
  paymentDueDatePending: boolean | null;
};

const toStats = (stats: ServerStats): DashboardStats => ({
  postedJobs: stats.totalJobsPostedCount ?? 0,
  openJobs: stats.openJobsCount ?? 0,
  ongoingJobs: stats.ongoingJobsCount ?? 0,
  upcomingJobs:
    (stats.upcomingJobsThisWeekCount ?? 0) + (stats.upcomingJobsNextWeekCount ?? 0),
  completedJobs: stats.completedJobsCount ?? 0,
  fillRate: stats.repeatHireRate ?? 0,
  monthlyJobs: toMonthlyJobs(stats.totalJobsPostedGraph),
  professionMix: [
    { label: 'Doctors', percent: stats.doctorPercentage ?? 0 },
    { label: 'Nurses', percent: stats.nursePercentage ?? 0 },
    { label: 'Others', percent: stats.otherProfessionalPercentage ?? 0 },
  ],
  topSpecializations: (stats.topSpecializationsGraph ?? [])
    .map(row => ({
      name: row.specialization ?? '-',
      percent: row.percentage ?? 0,
    }))
    .sort((a, b) => b.percent - a.percent)
    .slice(0, 5),
});

/** The website's rule: a branch that is in credit has nothing left to use. */
const creditLeft = ({ creditLimit, utilizedLimit }: ServerBranchCredit) => {
  const used = utilizedLimit ?? 0;
  return used < 0 ? 0 : Math.max(0, (creditLimit ?? 0) - used);
};

const toCreditSummary = (branches: ServerBranchCredit[]): CreditSummary | null => {
  // The website shows credit only for branches marked as new.
  const withCredit = branches.filter(branch => branch.isNewBranch);
  const limit = withCredit.reduce((sum, branch) => sum + (branch.creditLimit ?? 0), 0);
  if (!withCredit.length || limit <= 0) {
    return null;
  }
  const used = withCredit.reduce((sum, branch) => sum + (branch.utilizedLimit ?? 0), 0);
  const left = withCredit.reduce((sum, branch) => sum + creditLeft(branch), 0);
  return {
    limit,
    used,
    left,
    usedPercent: Math.min(100, Math.max(0, (used / limit) * 100)),
  };
};


const statsQuery = (token: string) => gql`
  query {
    withAuth(token: ${token}) {
      listTotalLocumHours(
        branchId: ""
        timelineType: "thisYear"
        type: "Morning"
        jobGraphType: "year"
        selectedYear: ${new Date().getFullYear()}
        selectedMonth: 5
        selectedWeek: 2
      ) {
        totalJobsPostedCount
        openJobsCount
        ongoingJobsCount
        upcomingJobsThisWeekCount
        upcomingJobsNextWeekCount
        completedJobsCount
        repeatHireRate
        doctorPercentage
        nursePercentage
        otherProfessionalPercentage
        totalJobsPostedGraph { month count }
        topSpecializationsGraph { specialization percentage }
      }
    }
  }
`;

export const dashboardApi = jobApi.injectEndpoints({
  endpoints: builder => ({
    // Tagged "Job", so posting, cancelling or editing a job refreshes the numbers.
    dashboardStats: builder.query<DashboardStats, void>({
      providesTags: ['Job'],
      query: () => statsQuery,
      transformResponse: (res: { withAuth: { listTotalLocumHours: ServerStats } }) =>
        toStats(res.withAuth.listTotalLocumHours),
    }),

    creditSummary: builder.query<CreditSummary | null, void>({
      providesTags: ['Job'],
      query: () => token =>
        gql`
          query {
            withAuth(token: ${token}) {
              listMiniJobBranches {
                creditLimit
                utilizedLimit
                isNewBranch
              }
            }
          }
        `,
      transformResponse: (res: {
        withAuth: { listMiniJobBranches: ServerBranchCredit[] };
      }) => toCreditSummary(res.withAuth.listMiniJobBranches),
    }),

    // There is no API for the total, so each branch is asked in one request
    // and the amounts are added.
    paymentDue: builder.query<PaymentDue, void>({
      providesTags: ['Job'],
      async queryFn(_arg, _api, _extra, baseQuery) {
        const branchList = await baseQuery(
          token => gql`
            query {
              withAuth(token: ${token}) {
                listMiniJobBranches { id }
              }
            }
          `,
        );
        if (branchList.error) {
          return { error: branchList.error };
        }
        const branches = (
          branchList.data as { withAuth: { listMiniJobBranches: { id: string }[] } }
        ).withAuth.listMiniJobBranches;
        if (!branches.length) {
          return { data: { amount: 0, overdue: false } };
        }

        const dues = await baseQuery(
          token => gql`
            query {
              withAuth(token: ${token}) {
                ${branches
              .map(
                (
                  { id },
                  index,
                ) => `branch${index}: listMiniJobByBranchID(branchId: ${str(id)}) {
                      amountPending
                      paymentDueDatePending
                    }`,
              )
              .join('\n')}
              }
            }
          `,
        );
        if (dues.error) {
          return { error: dues.error };
        }
        const rows = Object.values(
          (dues.data as { withAuth: Record<string, ServerBranchDue | null> }).withAuth,
        ).filter((row): row is ServerBranchDue => !!row);
        return {
          data: {
            amount: rows.reduce((sum, row) => sum + (row.amountPending ?? 0), 0),
            overdue: rows.some(row => row.paymentDueDatePending === true),
          },
        };
      },
    }),
  }),
});

export const { useDashboardStatsQuery, useCreditSummaryQuery, usePaymentDueQuery } =
  dashboardApi;
