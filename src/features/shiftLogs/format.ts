import { colors } from '@/theme';
import { formatDate, formatTime, fromTimestamp } from '@/utils/date';

const STATUS: Record<string, { label: string; color: string; background: string }> = {
  PENDING_APPROVAL: { label: 'Pending', color: colors.warn, background: colors.warnBg },
  PENDING_VERIFICATION: {
    label: 'Pending Verification',
    color: colors.warn,
    background: colors.warnBg,
  },
  APPROVED: { label: 'Approved', color: colors.good, background: colors.goodBg },
  // A disputed shift that was settled later.
  RESOLVED: { label: 'Approved', color: colors.good, background: colors.goodBg },
  DISPUTED: { label: 'Disputed', color: colors.crit, background: colors.critBg },
  REJECTED: { label: 'Rejected', color: colors.crit, background: colors.critBg },
  CANCELLED: { label: 'Cancelled', color: colors.muted, background: colors.soft },
};

export const statusOf = (status: string) =>
  STATUS[status] ?? {
    label: status || '-',
    color: colors.muted,
    background: colors.soft,
  };

/** Only these shifts can be approved or disputed. */
export const isPending = (status: string) => status === 'PENDING_APPROVAL';

export const dayOf = (time: number | null) =>
  time === null ? '-' : formatDate(fromTimestamp(time).date);

export const clockOf = (time: number | null) =>
  time === null ? '' : formatTime(fromTimestamp(time).time);

export const dateTimeOf = (time: number | null) =>
  time === null ? '-' : `${dayOf(time)}, ${clockOf(time)}`;

export const hoursOf = (hours: number | null) =>
  hours === null || Number.isNaN(hours) ? '-' : hours.toFixed(2);

export const money = (amount: number) =>
  `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
