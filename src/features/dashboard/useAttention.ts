import { useMemo } from 'react';
import { dayOf } from '@/features/shiftLogs/format';
import { useOpenJobsInfiniteQuery } from '@/redux/apiSlices/jobApi';
import {
  SHIFT_PAGE_SIZE,
  useShiftLogsInfiniteQuery,
} from '@/redux/apiSlices/shiftLogApi';
import type { IconName } from '@/shared/components/Icon';
import { plural } from './format';

export type AttentionItem = {
  key: string;
  icon: IconName;
  tone: 'blue' | 'warn' | 'crit';
  title: string;
  subtitle: string;
  /** Where tapping the row goes. */
  target: 'jobs' | 'shiftLogs' | 'repost';
};

const NO_FILTERS = { search: '', branch: '' };

/** A count from a list that loads page by page: "10+" when there may be more. */
const countText = (count: number, hasMore: boolean) => `${count}${hasMore ? '+' : ''}`;

/** "1 job", "3 jobs", "10+ jobs". */
const countWithWord = (count: number, hasMore: boolean, word: string) =>
  `${countText(count, hasMore)} ${count === 1 && !hasMore ? word : `${word}s`}`;

/**
 * What the employer should look at now: applications to review, shifts to
 * approve and jobs that started with nobody hired. All of it comes from lists
 * the Jobs and Shift Logs tabs already load, so the numbers agree with them.
 */
export function useAttention() {
  const openJobs = useOpenJobsInfiniteQuery(NO_FILTERS);
  const pendingShifts = useShiftLogsInfiniteQuery({ approved: 'PENDING_APPROVAL' });

  const items = useMemo(() => {
    const result: AttentionItem[] = [];

    const jobs = openJobs.data?.pages.flat() ?? [];
    const withApplications = jobs.filter(job => job.applications > 0);
    if (withApplications.length) {
      const waiting = withApplications.reduce((sum, job) => sum + job.applications, 0);
      const more = !!openJobs.hasNextPage;
      result.push({
        key: 'applications',
        icon: 'users',
        tone: 'blue',
        title: `${countWithWord(waiting, more, 'application')} waiting`,
        subtitle: `Across ${countWithWord(withApplications.length, more, 'open job')}`,
        target: 'jobs',
      });
    }

    const shifts = pendingShifts.data?.pages[0] ?? [];
    if (shifts.length) {
      const first = shifts[0];
      const more = shifts.length >= SHIFT_PAGE_SIZE;
      result.push({
        key: 'shifts',
        icon: 'clock',
        tone: 'warn',
        title: `${countWithWord(shifts.length, more, 'shift log')} to approve`,
        subtitle: `${first.code} · ${first.specialization}, ${dayOf(first.start)}`,
        target: 'shiftLogs',
      });
    }

    // An open job whose start time has passed and still has seats to fill.
    const now = Date.now();
    const expired = jobs.filter(
      job => job.start !== null && job.start < now && job.filled < job.required,
    );
    if (expired.length) {
      result.push({
        key: 'expired',
        icon: 'briefcase',
        tone: 'crit',
        title: `${plural(expired.length, 'job')} expired unfilled`,
        subtitle: 'Post it again',
        target: 'repost',
      });
    }

    return result;
  }, [openJobs.data, openJobs.hasNextPage, pendingShifts.data]);

  const applicationsWaiting = items.find(item => item.key === 'applications')?.title;

  return {
    items,
    /** "20 applications waiting", for the overview card. */
    applicationsWaiting,
    isLoading: openJobs.isLoading || pendingShifts.isLoading,
    isError: openJobs.isError || pendingShifts.isError,
    refetch: () => Promise.all([openJobs.refetch(), pendingShifts.refetch()]),
  };
}
