import { skipToken } from '@reduxjs/toolkit/query';
import {
  useApplicationsInfiniteQuery,
  useOpenJobsInfiniteQuery,
  type ApplicationType,
  type JobApplication,
  type OpenJob,
} from '@/redux/apiSlices/jobApi';

export const TABS = ['Open', 'Accepted', 'Ongoing', 'Completed', 'Cancelled'] as const;
export type Tab = (typeof TABS)[number];


export const TYPES: Record<Exclude<Tab, 'Open'>, ApplicationType> = {
  Accepted: 'UPCOMING',
  Ongoing: 'ONGOING',
  Completed: 'FINISHED',
  Cancelled: 'CANCELLED',
};

export type JobFilters = {
  search: string;
  branch: string;
  /** "date" keeps the server's order. */
  sort: 'date' | 'apps';
  camp: '' | 'yes' | 'no';
};

export const NO_FILTERS: JobFilters = { search: '', branch: '', sort: 'date', camp: '' };

export type JobRow = OpenJob | JobApplication;

/** The list behind one tab. Only that list is asked for. */
export function useJobList(tab: Tab, { search, branch }: JobFilters) {
  const open = useOpenJobsInfiniteQuery(tab === 'Open' ? { search, branch } : skipToken);
  const applications = useApplicationsInfiniteQuery(
    tab === 'Open' ? skipToken : { search, branch, type: TYPES[tab] },
  );
  return tab === 'Open' ? open : applications;
}

/**
 * The loaded rows with camp duty and sort applied. The server can do neither,
 * so both are done here.
 */
export function arrangeRows(pages: JobRow[][], { sort, camp }: JobFilters) {
  // A job can move between pages while scrolling, so drop repeats.
  const byId = new Map(pages.flat().map(row => [row.id, row]));
  const rows = [...byId.values()].filter(
    row => !camp || row.campDuty === (camp === 'yes'),
  );
  return sort === 'apps' ? rows.sort((a, b) => b.applications - a.applications) : rows;
}
