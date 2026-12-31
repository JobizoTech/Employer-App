import {
  SHIFT_PAGE_SIZE,
  useShiftLogsInfiniteQuery,
} from '@/redux/apiSlices/shiftLogApi';

export function usePendingCount() {
  const { data } = useShiftLogsInfiniteQuery({ approved: 'PENDING_APPROVAL' });
  if (!data) {
    return undefined;
  }
  const count = data.pages[0]?.length ?? 0;
  if (count >= SHIFT_PAGE_SIZE) {
    return `${SHIFT_PAGE_SIZE}+`;
  }
  return count ? String(count) : '';
}
