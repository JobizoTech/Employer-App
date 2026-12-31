import { StyleSheet, View } from 'react-native';
import { errorMessage } from '@/features/auth/api/errors';
import type { CreditSummary, PaymentDue } from '@/redux/apiSlices/dashboardApi';
import { AppText } from '@/shared/components';
import { colors, spacing } from '@/theme';
import { rupees } from '../format';
import { Card, LoadError } from './Section';

type Props = {
  credit?: CreditSummary | null;
  payment?: PaymentDue;
  creditError?: unknown;
  paymentError?: unknown;
  onRetry: () => void;
};

// The website warns when this much of the credit is used.
const HIGH_USE_PERCENT = 85;

/** How much credit is used, and the payment that is due. */
export function BillingCard({
  credit,
  payment,
  creditError,
  paymentError,
  onRetry,
}: Props) {
  if (paymentError && !payment) {
    return <LoadError message={errorMessage(paymentError)} onRetry={onRetry} />;
  }

  return (
    <Card style={styles.card}>
      {!!creditError && credit === undefined && (
        <AppText size={13} color={colors.muted}>
          Credit details could not be loaded. Pull down to try again.
        </AppText>
      )}
      {!!credit && (
        <View style={styles.block}>
          <View style={styles.row}>
            <AppText size={16} weight="bold">
              Credit used
            </AppText>
            <AppText
              size={18}
              weight="bold"
              color={credit.usedPercent > HIGH_USE_PERCENT ? colors.crit : colors.ink}
            >
              {credit.usedPercent.toFixed(1)}%
            </AppText>
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                {
                  width: `${credit.usedPercent}%`,
                  backgroundColor:
                    credit.usedPercent > HIGH_USE_PERCENT ? colors.crit : colors.blue,
                },
              ]}
            />
          </View>
          <AppText size={13} color={colors.muted}>
            {rupees(credit.left)} left of {rupees(credit.limit)}
          </AppText>
        </View>
      )}

      <View style={[styles.row, (!!credit || !!creditError) && styles.divider]}>
        <View>
          <AppText size={16} weight="bold">
            Payment due
          </AppText>
          {payment?.overdue && (
            <AppText size={12} weight="semibold" color={colors.crit}>
              Overdue. Please clear it to keep posting jobs.
            </AppText>
          )}
        </View>
        <AppText
          size={18}
          weight="bold"
          color={payment?.overdue ? colors.crit : colors.ink}
        >
          {payment ? rupees(payment.amount) : '–'}
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.lg },
  block: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  divider: { paddingTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.line },
  track: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: colors.soft,
  },
  fill: { height: '100%', borderRadius: 4 },
});
