import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/theme';
import { AppText } from './AppText';

type Props = {
  label: string;
  step: number;
  total: number;
};

export function StepProgress({ label, step, total }: Props) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <AppText size={12} weight="semibold">
          {label}
        </AppText>
        <AppText size={12} weight="medium" color={colors.muted}>
          Step {step} of {total}
        </AppText>
      </View>
      <View style={styles.bars}>
        {Array.from({ length: total }, (_, index) => (
          <View key={index} style={[styles.bar, index < step && styles.filled]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm,
    paddingTop: spacing.md,
    paddingBottom: 12,
    paddingHorizontal: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.surface,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  bars: { flexDirection: 'row', gap: spacing.xs },
  bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.line },
  filled: {
    backgroundColor: colors.blue,
    experimental_backgroundImage: `linear-gradient(90deg, ${colors.blue}, ${colors.accent})`,
  },
});
