import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/features/auth/api/errors';
import { useBranchesQuery } from '@/redux/apiSlices/jobApi';
import { AppText, BottomSheet, Button, ErrorBanner } from '@/shared/components';
import { colors, spacing } from '@/theme';

type Props = {
  /** The branch in use. Empty means all. */
  branch: string;
  onApply: (branch: string) => void;
  onClose: () => void;
};

export function JobFilterSheet({ branch, onApply, onClose }: Props) {
  const [picked, setPicked] = useState(branch);
  // Only the branches this employer may see.
  const branches = useBranchesQuery();
  const options = [
    { value: '', label: 'All' },
    ...(branches.data ?? []).map(item => ({ value: item.label, label: item.label })),
  ];

  return (
    <BottomSheet title="Filter" visible onClose={onClose}>
      <AppText size={13} weight="bold">
        Branch
      </AppText>
      {branches.isError && <ErrorBanner message={errorMessage(branches.error)} />}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.chips}>
        {options.map(option => {
          const selected = option.value === picked;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setPicked(option.value)}
              style={[styles.chip, selected && styles.selected]}
            >
              <AppText
                size={13}
                weight={selected ? 'bold' : 'regular'}
                color={selected ? colors.onDark : colors.ink}
              >
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={styles.actions}>
        <View style={styles.reset}>
          <Button variant="secondary" label="Reset" onPress={() => setPicked('')} />
        </View>
        <View style={styles.apply}>
          <Button variant="navy" label="Show jobs" onPress={() => onApply(picked)} />
        </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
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
