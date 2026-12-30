import { skipToken } from '@reduxjs/toolkit/query/react';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import {
  useJobCostQuery,
  useMinRateQuery,
  useProfessionHoursQuery,
  type BranchStatus,
  type Credit,
} from '@/redux/apiSlices/jobApi';
import { toJobs } from './shifts';
import type { JobRules, PostJobValues } from './validation/schemas';

/** Minimum rate and allowed hours for the choices made on step 1. */
export function useJobRules(form: UseFormReturn<PostJobValues>) {
  const [branch, department, profession, qualification, specialization, experience] =
    useWatch({
      control: form.control,
      name: [
        'branch',
        'department',
        'profession',
        'qualification',
        'specialization',
        'experience',
      ],
    });

  const rate = useMinRateQuery(
    experience
      ? {
          branch,
          department,
          profession,
          qualification,
          specialization,
          experience,
        }
      : skipToken,
  );
  const hours = useProfessionHoursQuery(profession || skipToken);

  // currentData: never check against the previous choice's limits.
  const minRate = rate.currentData;
  const allowed = hours.currentData;
  const rules: JobRules | undefined =
    minRate !== undefined && allowed ? { minRate, ...allowed } : undefined;

  return {
    rules,
    isFetching: rate.isFetching || hours.isFetching,
    error: rate.error ?? hours.error,
    retry: () => {
      if (rate.isError) {
        rate.refetch();
      }
      if (hours.isError) {
        hours.refetch();
      }
    },
  };
}

/** Why this branch may not post right now. Wording is from the website. */
export function blockingReasons(status: BranchStatus) {
  const due = `₹${(status.amountPending ?? 0).toLocaleString('en-IN')}`;
  return [
    status.shiftApprovedBufferDays &&
      'Please provide approval on shifts for that period to continue posting jobs.',
    status.exchaustUtilizedLimit && 'Your branch has reached its credit limit.',
    status.paymentDueDatePending &&
      `Your payment due date has passed. Please clear the outstanding dues of ${due} to continue posting shifts`,
    status.branchActivate === false &&
      'This branch is inactive. To activate it, please contact our support team at support@jobizo.com',
  ].filter((reason): reason is string => !!reason);
}

/** The server's price for the shifts in the form. */
export function useJobCost(form: UseFormReturn<PostJobValues>, enabled: boolean) {
  const [
    shifts,
    branch,
    department,
    profession,
    qualification,
    specialization,
    experience,
  ] = useWatch({
    control: form.control,
    name: [
      'shifts',
      'branch',
      'department',
      'profession',
      'qualification',
      'specialization',
      'experience',
    ],
  });
  const jobs = toJobs(shifts);
  const query = useJobCostQuery(
    enabled && jobs.length
      ? {
          choices: {
            branch,
            department,
            profession,
            qualification,
            specialization,
            experience,
          },
          jobs: jobs.map(({ rate, applicants, hours, startTime, endTime }) => ({
            rate,
            applicants,
            hours,
            startTime,
            endTime,
          })),
        }
      : skipToken,
  );
  return { jobs, query };
}

/** The website's message when this job would go over the branch's credit. */
export function creditError({ limit, used, allowedOverrun }: Credit, total: number) {
  if (limit === null || used + total <= limit + (limit * allowedOverrun) / 100) {
    return;
  }
  const remaining = Math.max(0, limit - used).toLocaleString('en-IN');
  return `You have ₹${remaining} credit remaining, which isn't enough to post this job. Please reduce the number of shifts or clear the outstanding bill to continue posting. For assistance, contact the finance team at finance@jobizo.com.`;
}
