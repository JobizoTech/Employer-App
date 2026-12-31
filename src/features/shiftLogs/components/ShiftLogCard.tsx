import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { ShiftLog } from '@/redux/apiSlices/shiftLogApi';
import { AppText, Button } from '@/shared/components';
import { colors, radius, spacing } from '@/theme';
import { clockOf, dayOf, hoursOf, isPending, money, statusOf } from '../format';

type Props = {
  log: ShiftLog;
  approving: boolean;
  onOpen: (log: ShiftLog) => void;
  onApprove: (log: ShiftLog) => void;
  onDispute: (log: ShiftLog) => void;
};

export function StatusPill({ status }: { status: string }) {
  const { label, color, background } = statusOf(status);
  return (
    <View style={[styles.pill, { backgroundColor: background }]}>
      <AppText size={11} weight="semibold" color={color}>
        {label}
      </AppText>
    </View>
  );
}

// One time in the "planned against actual" table.
function Cell({ time }: { time: number | null }) {
  return (
    <AppText size={13} weight="bold" style={styles.column}>
      {time === null ? '-' : `${dayOf(time)}\n${clockOf(time)}`}
    </AppText>
  );
}

function Key({ label, wide }: { label: string; wide?: boolean }) {
  return (
    <AppText size={11} color={colors.muted} style={wide ? styles.column : styles.side}>
      {label}
    </AppText>
  );
}

export const ShiftLogCard = memo(function Card({
  log,
  approving,
  onOpen,
  onApprove,
  onDispute,
}: Props) {
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Shift log of ${log.name}, job ${log.code}`}
        onPress={() => onOpen(log)}
      >
        <View style={styles.top}>
          <AppText size={12} color={colors.muted}>
            Job ID {log.code}
          </AppText>
          <StatusPill status={log.status} />
        </View>
        <AppText size={17} weight="bold" style={styles.name}>
          {log.name}
        </AppText>
        <AppText size={12} color={colors.muted}>
          {log.specialization}
        </AppText>

        <View style={styles.compare}>
          <View style={styles.line}>
            <Key label="" />
            <Key label="Shift" wide />
            <Key label="Check in / out" wide />
          </View>
          <View style={styles.line}>
            <Key label="Start" />
            <Cell time={log.start} />
            <Cell time={log.checkIn} />
          </View>
          <View style={styles.line}>
            <Key label="End" />
            <Cell time={log.end} />
            <Cell time={log.checkOut} />
          </View>
        </View>

        <View style={styles.totals}>
          <View>
            <AppText size={11} color={colors.muted}>
              Actual job hours
            </AppText>
            <AppText size={19} weight="bold">
              {hoursOf(log.hours)}
            </AppText>
          </View>
          <View style={styles.right}>
            <AppText size={11} color={colors.muted}>
              Total cost
            </AppText>
            <AppText size={19} weight="bold">
              {money(log.cost)}
            </AppText>
          </View>
        </View>
      </Pressable>

      {isPending(log.status) && (
        <View style={styles.actions}>
          <View style={styles.column}>
            <Button
              variant="secondary"
              label="Dispute"
              disabled={approving}
              onPress={() => onDispute(log)}
            />
          </View>
          <View style={styles.column}>
            <Button
              variant="navy"
              label="Approve"
              loading={approving}
              onPress={() => onApprove(log)}
            />
          </View>
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  pill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  name: { marginTop: 4 },
  compare: {
    gap: spacing.sm,
    marginTop: 10,
    padding: 10,
    borderRadius: radius.button,
    backgroundColor: colors.panel,
  },
  line: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  side: { width: 38 },
  column: { flex: 1 },
  totals: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  right: { alignItems: 'flex-end' },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: 10 },
});
