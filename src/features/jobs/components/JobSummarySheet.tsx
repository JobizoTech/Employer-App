import { ScrollView, StyleSheet, View } from 'react-native';
import type { ApplicationType, JobApplication } from '@/redux/apiSlices/jobApi';
import { AppText, BottomSheet, Button } from '@/shared/components';
import { colors, spacing } from '@/theme';
import { formatDate, fromTimestamp } from '@/utils/date';

type Props = {
  item: JobApplication;
  status: ApplicationType;
  /** For buttons whose screen is not built yet. */
  onSoon: (title: string) => void;
  onClose: () => void;
};

const STATUS: Record<ApplicationType, string> = {
  UPCOMING: 'Accepted',
  ONGOING: 'Ongoing',
  FINISHED: 'Completed',
  CANCELLED: 'Cancelled',
};

const day = (timestamp: number | null) =>
  timestamp === null ? '-' : formatDate(fromTimestamp(timestamp).date);

/** The design's short view of a job. */
export function JobSummarySheet({ item, status, onSoon, onClose }: Props) {
  const ended = status === 'FINISHED' || status === 'CANCELLED';
  const rows = [
    ['Job ID', item.code],
    ['Profession', item.profession],
    ['Dates', `${day(item.start)} – ${day(item.end)}`],
    ['Positions', `${item.filled} of ${item.required} filled`],
    ['Applications', String(item.applications)],
    ['Rate', `₹${item.rate.toLocaleString('en-IN')}/hr`],
    ['Camp duty', item.campDuty ? 'Yes' : 'No'],
  ];

  return (
    <BottomSheet visible onClose={onClose}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.row}>
          <AppText size={18} weight="bold" style={styles.flex}>
            {item.specialization}
          </AppText>
          <View style={styles.pill}>
            <AppText size={12} weight="bold" color={colors.blue}>
              {STATUS[status]}
            </AppText>
          </View>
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
        <Button
          variant="navy"
          label={`View applications (${item.applications})`}
          onPress={() => onSoon('Applications')}
        />
        {ended && (
          <Button
            variant="navy"
            label="Post again"
            onPress={() => onSoon('Post again')}
          />
        )}
        <Button
          variant="secondary"
          label="Save as template"
          onPress={() => onSoon('Save as template')}
        />
        <Button variant="secondary" label="Share" onPress={() => onSoon('Share')} />
        <Button variant="secondary" label="Close" onPress={onClose} />
      </ScrollView>
    </BottomSheet>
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
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.blueTint,
  },
});
