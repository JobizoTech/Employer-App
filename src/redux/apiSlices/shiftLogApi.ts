import { createApi } from '@reduxjs/toolkit/query/react';
import { gql } from 'graphql-request';
import { authorizedQuery, str } from '../baseQuery';

export type ShiftLog = {
  id: string;
  /** The professional's id, needed to approve or dispute. */
  userId: string;
  code: string;
  name: string;
  specialization: string;
  /** Times in milliseconds. Check in and out are null if they never happened. */
  start: number | null;
  end: number | null;
  checkIn: number | null;
  checkOut: number | null;
  hours: number | null;
  cost: number;
  /** The server's word, such as "PENDING_APPROVAL". */
  status: string;
  approvedAt: number | null;
  disputedReason: string | null;
  disputedComment: string | null;
  disputedAt: number | null;
  resolvedReason: string | null;
  resolvedComment: string | null;
  resolvedAt: number | null;
};

type ServerShiftLog = {
  id: string;
  userId: string | null;
  code: string | null;
  user: string | null;
  specialization: string | null;
  startDateTime: string | null;
  endDateTime: string | null;
  in: string | null;
  out: string | null;
  actualJobHours: string | null;
  cost: number | null;
  approved: string | null;
  approvedAt: string | null;
  disputedReason: string | null;
  disputedComment: string | null;
  disputedCreatedAt: string | null;
  resolvedReason: string | null;
  resolvedComment: string | null;
  resolvedApprovedAt: string | null;
};

export type ShiftReview = {
  id: string;
  userId: string;
  approved: 'APPROVED' | 'DISPUTED';
  reason?: string;
  comment?: string;
};

export const SHIFT_PAGE_SIZE = 10;

// The server sends times in milliseconds, or sometimes in seconds.
const toTime = (value: string | null) => {
  const time = Number(value);
  if (!time) {
    return null;
  }
  return time < 1e11 ? time * 1000 : time;
};

const toShiftLog = (log: ServerShiftLog): ShiftLog => ({
  id: log.id,
  userId: log.userId ?? '',
  code: log.code ?? '-',
  name: log.user || 'Professional',
  specialization: log.specialization ?? '-',
  start: toTime(log.startDateTime),
  end: toTime(log.endDateTime),
  checkIn: toTime(log.in),
  checkOut: toTime(log.out),
  hours: log.actualJobHours ? Number(log.actualJobHours) : null,
  cost: log.cost ?? 0,
  status: log.approved ?? '',
  approvedAt: toTime(log.approvedAt),
  disputedReason: log.disputedReason,
  disputedComment: log.disputedComment,
  disputedAt: toTime(log.disputedCreatedAt),
  resolvedReason: log.resolvedReason,
  resolvedComment: log.resolvedComment,
  resolvedAt: toTime(log.resolvedApprovedAt),
});

export const shiftLogApi = createApi({
  reducerPath: 'shiftLogApi',
  baseQuery: authorizedQuery,
  tagTypes: ['ShiftLog'],
  endpoints: builder => ({
    // "approved" filters by status. Empty means all.
    shiftLogs: builder.infiniteQuery<ShiftLog[], { approved: string }, number>({
      providesTags: ['ShiftLog'],
      infiniteQueryOptions: {
        initialPageParam: 0,
        getNextPageParam: (lastPage, _pages, page) =>
          lastPage.length < SHIFT_PAGE_SIZE ? undefined : page + 1,
      },
      query:
        ({ queryArg, pageParam }) =>
        token => {
          const status = queryArg.approved ? `, approved: ${str(queryArg.approved)}` : '';
          return gql`
          query {
            withAuth(token: ${token}) {
              listMiniJobShiftLogs(limit: ${SHIFT_PAGE_SIZE}, offset: ${pageParam}${status}) {
                id
                userId
                code
                user
                specialization
                startDateTime
                endDateTime
                in
                out
                actualJobHours
                cost
                approved
                approvedAt
                disputedReason
                disputedComment
                disputedCreatedAt
                resolvedReason
                resolvedComment
                resolvedApprovedAt
              }
            }
          }
        `;
        },
      transformResponse: (res: {
        withAuth: { listMiniJobShiftLogs: ServerShiftLog[] };
      }) => res.withAuth.listMiniJobShiftLogs.map(toShiftLog),
    }),

    // Approve or dispute. The backend made this a "query", though it saves data.
    reviewShift: builder.mutation<{ success: boolean; message: string }, ShiftReview>({
      invalidatesTags: ['ShiftLog'],
      query:
        ({ id, userId, approved, reason, comment }) =>
        token => {
          const dispute = [
            reason && `, disputedReason: ${str(reason)}`,
            comment && `, disputedComment: ${str(comment)}`,
          ]
            .filter(Boolean)
            .join('');
          return gql`
          query {
            withAuth(token: ${token}) {
              updateShiftApprovalStatus(jobId: ${str(id)}, userId: ${str(
            userId,
          )}, approved: ${str(approved)}${dispute}) {
                success
                message
              }
            }
          }
        `;
        },
      transformResponse: (res: {
        withAuth: {
          updateShiftApprovalStatus: { success: boolean | null; message: string | null };
        };
      }) => ({
        success: res.withAuth.updateShiftApprovalStatus.success === true,
        message: res.withAuth.updateShiftApprovalStatus.message ?? '',
      }),
    }),
  }),
});

export const { useShiftLogsInfiniteQuery, useReviewShiftMutation } = shiftLogApi;
