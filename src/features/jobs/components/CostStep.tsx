import { StyleSheet, View } from 'react-native';
import { errorMessage } from '@/features/auth/api/errors';
import type { useJobCost } from '../rules';
import { AppText, ErrorBanner, TextLink } from '@/shared/components';
import { colors, radius, spacing } from '@/theme';
import { StepCard } from './StepCard';

const money = (amount: number) =>
  `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export function CostStep({ jobs, query }: ReturnType<typeof useJobCost>) {
  const cost = query.currentData;

  return (
    <StepCard icon="bill" title="Cost Details">
      {!jobs.length && (
        <AppText size={13} color={colors.muted} center>
          No shifts created yet. Generate shifts to see cost breakdown.
        </AppText>
      )}
      {query.isFetching && (
        <AppText size={13} color={colors.muted} center>
          Calculating cost...
        </AppText>
      )}
      {query.isError && !query.isFetching && (
        <>
          <ErrorBanner message={errorMessage(query.error)} />
          <TextLink label="Try again" onPress={query.refetch} />
        </>
      )}
      {cost && !query.isFetching && (
        <View style={styles.table}>
          <View style={styles.row}>
            <AppText size={13} weight="bold">
              Total Cost for
            </AppText>
            <View style={styles.pill}>
              <AppText size={13}>
                {jobs.length} {jobs.length === 1 ? 'Job' : 'Jobs'}
              </AppText>
            </View>
          </View>
          <Row label="Professional Charges" amount={cost.charges} />
          <Row label={`Convenience Fees (${cost.feePercent}%)`} amount={cost.fee} />
          <Row label="Taxes (18% on convenience fees)" amount={cost.tax} />
          <View style={[styles.row, styles.totalRow]}>
            <AppText size={16} weight="bold">
              Total Amount
            </AppText>
            <AppText size={20} weight="bold" color={colors.blue}>
              {money(cost.total)}
            </AppText>
          </View>
        </View>
      )}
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
