import { Pressable, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/features/auth/api/errors';
import { professionals, rateText } from '@/features/jobs/components/PreviousJobs';
import type { PostedJob } from '@/redux/apiSlices/jobApi';
import { AppText, Button, Icon } from '@/shared/components';
import { colors, radius, spacing } from '@/theme';
import { Card, LoadError } from './Section';

type Props = {
  jobs?: PostedJob[];
  isLoading: boolean;
  error?: unknown;
  /** Opens the post a job form with the list of earlier jobs. */
  onOpen: () => void;
  onPostJob: () => void;
  onRetry: () => void;
};

// The full list is in the post a job form.
const JOBS_SHOWN = 2;

export function PreviousJobsSection({
  jobs,
  isLoading,
  error,
  onOpen,
  onPostJob,
  onRetry,
}: Props) {
  if (error && !jobs) {
    return <LoadError message={errorMessage(error)} onRetry={onRetry} />;
  }

  if (!jobs?.length) {
    return (
      <Card style={styles.empty}>
        <AppText color={colors.muted}>
          {isLoading ? 'Loading...' : 'No job history available'}
        </AppText>
        {!isLoading && <Button variant="navy" label="Post a Job" onPress={onPostJob} />}
      </Card>
    );
  }

  return (
    <Card style={styles.card}>
      {jobs.slice(0, JOBS_SHOWN).map((job, index) => (
        <Pressable
          key={job.id}
          accessibilityRole="button"
          accessibilityHint="Opens your earlier jobs so you can post one again"
          onPress={onOpen}
          style={[styles.row, index > 0 && styles.divider]}
        >
          <View style={styles.icon}>
            <Icon name="briefcase" color={colors.blue} />
          </View>
          <View style={styles.text}>
            <AppText size={15} weight="bold" numberOfLines={1}>
              {job.specialization?.name ?? 'Job'}
            </AppText>
            <AppText size={12} color={colors.muted} numberOfLines={2}>
              {[job.code, professionals(job.numberOfJobs ?? 1), rateText(job)]
                .filter(Boolean)
                .join(' · ')}
            </AppText>
          </View>
          <Icon name="chevronRight" size={20} color={colors.muted} />
        </Pressable>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 0 },
  empty: { gap: spacing.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.lg,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.line },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.infoBg,
  },
  text: { flex: 1, gap: 2 },
});
