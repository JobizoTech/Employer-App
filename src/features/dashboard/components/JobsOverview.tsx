import { Pressable, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/features/auth/api/errors';
import type { DashboardStats } from '@/redux/apiSlices/dashboardApi';
import { AppText } from '@/shared/components';
import { colors, spacing } from '@/theme';
import type { Tab } from '@/features/jobs/useJobList';
import { countText } from '../format';
import { LoadError } from './Section';

type Props = {
  stats?: DashboardStats;
  error?: unknown;
  /** For example "20 applications waiting". */
  applicationsWaiting?: string;
  onOpenJobs: (tab: Tab) => void;
  onRetry: () => void;
};

export function JobsOverview({
  stats,
  error,
  applicationsWaiting,
  onOpenJobs,
  onRetry,
}: Props) {
  const smallCards: { label: string; value?: number; tab: Tab }[] = [
    { label: 'Ongoing Jobs', value: stats?.ongoingJobs, tab: 'Ongoing' },
    { label: 'Upcoming Jobs', value: stats?.upcomingJobs, tab: 'Accepted' },
    { label: 'Completed Jobs', value: stats?.completedJobs, tab: 'Completed' },
  ];

  return (
    <View style={styles.wrapper}>
      <View style={styles.card}>
        {/* The design's faded circle in the corner. */}
        <View style={styles.circle} />
        <View style={styles.top}>
          <View style={styles.flex}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Open jobs ${countText(stats?.openJobs)}`}
              onPress={() => onOpenJobs('Open')}
            >
              <AppText size={12} color={colors.onDarkMuted}>
                Open Jobs
              </AppText>
              <AppText size={48} weight="bold" color={colors.onDark}>
                {countText(stats?.openJobs)}
              </AppText>
            </Pressable>
            {!!applicationsWaiting && (
              <AppText size={12} color={colors.onDarkMuted}>
                {applicationsWaiting}
              </AppText>
            )}
          </View>
          <View style={styles.rate}>
            <AppText size={26} weight="bold" color={colors.onDark}>
              {stats ? `${Math.round(stats.fillRate)}%` : '–'}
            </AppText>
            <AppText size={12} color={colors.onDarkMuted}>
              fill rate
            </AppText>
          </View>
        </View>

        <View style={styles.row}>
          {smallCards.map(({ label, value, tab }) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              onPress={() => onOpenJobs(tab)}
              style={styles.small}
            >
              <AppText size={18} weight="bold" color={colors.onDark}>
                {countText(value)}
              </AppText>
              <AppText size={11} color={colors.onDark}>
                {label}
              </AppText>
            </Pressable>
          ))}
        </View>
      </View>
      {!!error && !stats && <LoadError message={errorMessage(error)} onRetry={onRetry} />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  card: {
    overflow: 'hidden',
    gap: spacing.md,
    padding: 14,
    borderRadius: 22,
    backgroundColor: colors.blue,
    experimental_backgroundImage: `linear-gradient(150deg, ${colors.navy}, ${colors.blue} 70%)`,
    boxShadow: '0 12px 26px rgba(4,69,136,0.3)',
  },
  circle: {
    position: 'absolute',
    top: -44,
    right: -44,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  flex: { flex: 1 },
  rate: { alignItems: 'flex-end' },
  row: { flexDirection: 'row', gap: spacing.sm },
  small: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
});
