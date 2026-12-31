import { ScrollView, StyleSheet, View } from 'react-native';
import type { ShiftLog } from '@/redux/apiSlices/shiftLogApi';
import { AppText, Button } from '@/shared/components';
import { colors, radius, spacing } from '@/theme';
import { dateTimeOf, hoursOf, isPending, money } from '../format';
import { StatusPill } from './ShiftLogCard';

type Props = {
  log: ShiftLog;
  onApprove: () => void;
  onDispute: () => void;
  onClose: () => void;
};

/** What happened to a shift after it was worked, oldest first. */
function history(log: ShiftLog) {
  const items: { title: string; text?: string | null; at: number | null }[] = [];
  const disputed = log.status === 'DISPUTED' || log.status === 'RESOLVED';
  if (disputed && log.disputedReason) {
    items.push({
      title: `Dispute raised: ${log.disputedReason}`,
      text: log.disputedComment,
      at: log.disputedAt,
    });
  }
  if (log.status === 'APPROVED') {
    items.push({ title: 'Approved', at: log.approvedAt });
  }
  if (log.status === 'RESOLVED') {
    items.push({
      title: 'Approved',
      text: [log.resolvedReason, log.resolvedComment].filter(Boolean).join('. '),
      at: log.resolvedAt,
    });
  }
  return items;
}

export function ShiftLogDetails({ log, onApprove, onDispute, onClose }: Props) {
  const rows = [
    ['Job ID', log.code],
    ['Specialization', log.specialization],
    ['Shift start', dateTimeOf(log.start)],
    ['Shift end', dateTimeOf(log.end)],
    ['Check in', dateTimeOf(log.checkIn)],
    ['Check out', dateTimeOf(log.checkOut)],
    ['Actual job hours', hoursOf(log.hours)],
    ['Total cost', money(log.cost)],
  ];

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <View style={styles.row}>
        <AppText size={18} weight="bold" style={styles.flex}>
          {log.name}
        </AppText>
        <StatusPill status={log.status} />
      </View>
      {rows.map(([label, value]) => (
        <View key={label} style={styles.row}>
          <AppText size={14} color={colors.muted}>
            {label}
          </AppText>
          <AppText size={14} weight="bold" style={styles.value}>
            {value}
          </AppText>
        </View>
      ))}
      {history(log).map(item => (
        <View key={item.title} style={styles.event}>
          <AppText size={14} weight="bold">
            {item.title}
          </AppText>
          {!!item.text && <AppText size={13}>{item.text}</AppText>}
          <AppText size={12} color={colors.muted}>
            {dateTimeOf(item.at)}
          </AppText>
        </View>
      ))}
      {isPending(log.status) && (
        <>
          <Button variant="navy" label="Approve hours" onPress={onApprove} />
          <Button variant="secondary" label="Dispute" onPress={onDispute} />
        </>
      )}
      <Button variant="secondary" label="Close" onPress={onClose} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 0 },
  content: { gap: spacing.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  value: { flex: 1, textAlign: 'right' },
  event: {
    gap: 2,
    padding: 12,
    borderRadius: radius.button,
    backgroundColor: colors.panel,
  },
});
