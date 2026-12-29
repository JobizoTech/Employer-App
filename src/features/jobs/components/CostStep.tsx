import { useWatch, type UseFormReturn } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/shared/components';
import { colors, radius, spacing } from '@/theme';
import { jobCost } from '../shifts';
import type { PostJobValues } from '../validation/schemas';
import { StepCard } from './StepCard';

const money = (amount: number) =>
  `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export function CostStep({ form }: { form: UseFormReturn<PostJobValues> }) {
  const shifts = useWatch({ control: form.control, name: 'shifts' });
  const { charges, fee, tax, total } = jobCost(shifts);

  return (
    <StepCard icon="bill" title="Cost Details">
      <View style={styles.table}>
        <View style={styles.row}>
          <AppText size={13} weight="bold">
            Total Cost for
          </AppText>
          <View style={styles.pill}>
            <AppText size={13}>
              1 Job ({shifts.length} shift{shifts.length === 1 ? '' : 's'})
            </AppText>
          </View>
        </View>
        <Row label="Professional Charges" amount={charges} />
        <Row label="Convenience Fees (10%)" amount={fee} />
        <Row label="Taxes (18% on convenience fees)" amount={tax} />
        <View style={[styles.row, styles.totalRow]}>
          <AppText size={16} weight="bold">
            Total Amount
          </AppText>
          <AppText size={20} weight="bold" color={colors.blue}>
            {money(total)}
          </AppText>
        </View>
      </View>
    </StepCard>
  );
}

function Row({ label, amount }: { label: string; amount: number }) {
  return (
    <View style={styles.row}>
      <AppText size={13} style={styles.label}>
        {label}
      </AppText>
      <AppText size={13} weight="bold">
        {money(amount)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  table: {
    paddingHorizontal: 12,
    paddingVertical: spacing.xs,
    borderRadius: radius.button,
    backgroundColor: colors.soft,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  label: { flex: 1 },
  totalRow: { borderTopWidth: 2 },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: spacing.xs,
    borderRadius: radius.input,
    backgroundColor: colors.infoBg,
  },
});
