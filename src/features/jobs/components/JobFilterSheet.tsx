import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/features/auth/api/errors';
import { useBranchesQuery } from '@/redux/apiSlices/jobApi';
import { AppText, BottomSheet, Button, ErrorBanner } from '@/shared/components';
import { colors, spacing } from '@/theme';
import {
  arrangeRows,
  NO_FILTERS,
  useJobList,
  type JobFilters,
  type Tab,
} from '../useJobList';

export const SORT_LABELS = { date: 'Shift date', apps: 'Most applications' } as const;
export const CAMP_LABELS = { '': 'Any', yes: 'Yes', no: 'No' } as const;

type Props = {
  tab: Tab;
  /** The filters in use. */
  filters: JobFilters;
  onApply: (filters: JobFilters) => void;
  onClose: () => void;
};

export function JobFilterSheet({ tab, filters, onApply, onClose }: Props) {
  const [draft, setDraft] = useState(filters);
  // Only the branches this employer may see.
  const branches = useBranchesQuery();
  const branchOptions = [
    ['', 'All'],
    ...(branches.data ?? []).map(item => [item.label, item.label]),
  ];

  const list = useJobList(tab, draft);
  const count = list.currentData && arrangeRows(list.currentData.pages, draft).length;

  const show =
    count === undefined || (count === 0 && list.hasNextPage)
      ? 'Show jobs'
      : `Show ${count}${list.hasNextPage ? '+' : ''} job${count === 1 ? '' : 's'}`;

  const group = <Key extends 'branch' | 'sort' | 'camp'>(
    title: string,
    key: Key,
    options: string[][],
  ) => (
    <>
      <AppText size={13} weight="bold">
        {title}
      </AppText>
      <View style={styles.chips}>
        {options.map(([value, label]) => {
          const selected = draft[key] === value;
          return (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setDraft({ ...draft, [key]: value as JobFilters[Key] })}
              style={[styles.chip, selected && styles.selected]}
            >
              <AppText
                size={13}
                weight={selected ? 'bold' : 'regular'}
                color={selected ? colors.onDark : colors.ink}
              >
                {label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </>
  );

  return (
    <BottomSheet title="Filter and sort" visible onClose={onClose}>
      {/* Scrolls when there are many branches. */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.groups}>
        {branches.isError && <ErrorBanner message={errorMessage(branches.error)} />}
        {group('Branch', 'branch', branchOptions)}
        {group('Sort by', 'sort', Object.entries(SORT_LABELS))}
        {group('Camp duty', 'camp', Object.entries(CAMP_LABELS))}
      </ScrollView>
      <View style={styles.actions}>
        <View style={styles.reset}>
          <Button
            variant="secondary"
            label="Reset"
            // The search box is not part of this sheet.
            onPress={() => setDraft({ ...NO_FILTERS, search: draft.search })}
          />
        </View>
        <View style={styles.apply}>
          <Button variant="navy" label={show} onPress={() => onApply(draft)} />
        </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  groups: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 999,
  },
  selected: { backgroundColor: colors.blue, borderColor: colors.blue },
  actions: { flexDirection: 'row', gap: spacing.sm },
  reset: { flex: 1 },
  apply: { flex: 2 },
});
