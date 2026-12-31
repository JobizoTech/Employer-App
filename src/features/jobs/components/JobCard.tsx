import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { OpenJob } from '@/redux/apiSlices/jobApi';
import { AppText, Icon } from '@/shared/components';
import { colors, radius, sizes, spacing } from '@/theme';
import { formatDate, formatTime, fromTimestamp } from '@/utils/date';

export type JobAction = 'cancel' | 'edit' | 'applications';

type Props = {
  job: OpenJob;
  onAction: (action: JobAction, job: OpenJob) => void;
};

const DAY = 24 * 60 * 60 * 1000;

/** Date and time of a server timestamp, in India time. */
function when(timestamp: number | null) {
  if (timestamp === null) {
    return { date: '-', time: '' };
  }
  const { date, time } = fromTimestamp(timestamp);
  return { date: formatDate(date), time: formatTime(time) };
}

export function Moment({
  label,
  at,
  end,
}: {
  label: string;
  at: number | null;
  end?: boolean;
}) {
  const { date, time } = when(at);
  const align = end ? styles.right : undefined;
  return (
    <View>
      <AppText size={11} color={colors.muted} style={align}>
        {label}
      </AppText>
      <AppText size={14} weight="bold" style={align}>
        {date}
      </AppText>
      <AppText size={11} color={colors.muted} style={align}>
        {time}
      </AppText>
    </View>
  );
}

type ButtonProps = {
  label: string;
  /** Said after the label by screen readers, like "job MJ1". */
  about: string;
  onPress: () => void;
  /** "accent" and "navy" are the filled main button of a card. */
  variant?: 'plain' | 'danger' | 'dangerFill' | 'accent' | 'navy';
};

/** A button at the bottom of a job card. */
export function CardButton({ label, about, onPress, variant = 'plain' }: ButtonProps) {
  const color =
    variant === 'danger' || variant === 'dangerFill'
      ? colors.crit
      : variant === 'plain'
      ? colors.ink
      : colors.onDark;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${about}`}
      onPress={onPress}
      style={[styles.button, styles[variant]]}
    >
      <AppText size={14} weight="semibold" color={color}>
        {label}
      </AppText>
    </Pressable>
  );
}

// Memoised, so scrolling and new pages do not redraw the cards already there.
export const JobCard = memo(function Card({ job, onAction }: Props) {
  const { start, end, filled, required } = job;
  const days =
    start !== null && end !== null ? Math.max(1, Math.ceil((end - start) / DAY)) : null;
  const progress = required ? Math.min(filled / required, 1) : 0;

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={styles.icon}>
          <Icon name="briefcase" size={18} color={colors.navy} />
        </View>
        <View style={styles.flex}>
          <AppText size={15} weight="bold" color={colors.onDark}>
            {job.specialization}
          </AppText>
          <AppText size={12} color={colors.onDarkMuted}>
            Job ID {job.code}
          </AppText>
        </View>
        <View style={[styles.camp, job.campDuty && styles.campYes]}>
          <AppText
            size={11}
            weight="bold"
            color={job.campDuty ? colors.onDark : colors.navy}
          >
            Camp duty: {job.campDuty ? 'Yes' : 'No'}
          </AppText>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.dates}>
          <Moment label="Start date and time" at={start} />
          {days !== null && (
            <View style={styles.duration}>
              <AppText size={11} weight="bold" color={colors.blue}>
                {days} day{days === 1 ? '' : 's'} →
              </AppText>
            </View>
          )}
          <Moment label="End date and time" at={end} end />
        </View>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <AppText size={19} weight="bold">
              {job.applications}
            </AppText>
            <AppText size={11} color={colors.muted}>
              Applications received
            </AppText>
          </View>
          <View style={styles.stat}>
            <AppText size={19} weight="bold">
              {filled} of {required}
            </AppText>
            <AppText size={11} color={colors.muted}>
              Positions filled / available
            </AppText>
            <View
              accessibilityLabel={`${filled} of ${required} positions filled`}
              style={styles.track}
            >
              <View style={[styles.bar, { width: `${progress * 100}%` }]} />
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <CardButton
            variant="danger"
            label="Cancel"
            about={`job ${job.code}`}
            onPress={() => onAction('cancel', job)}
          />
          <CardButton
            label="Edit"
            about={`job ${job.code}`}
            onPress={() => onAction('edit', job)}
          />
          <CardButton
            variant="accent"
            label="View applications"
            about={`job ${job.code}`}
            onPress={() => onAction('applications', job)}
          />
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.button,
    backgroundColor: colors.surface,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: colors.navy,
  },
  icon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  camp: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors.surface,
  },
  campYes: { backgroundColor: colors.good },
  body: { gap: 10, padding: 14, paddingTop: 12 },
  dates: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  right: { textAlign: 'right' },
  duration: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors.blueTint,
  },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: {
    flex: 1,
    gap: 3,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: radius.button,
    backgroundColor: colors.panel,
  },
  track: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
    backgroundColor: colors.line,
  },
  bar: { height: '100%', backgroundColor: colors.blue },
  actions: { flexDirection: 'row', gap: spacing.sm },
  button: {
    minHeight: sizes.touch,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.button,
  },
  plain: {},
  dangerFill: { borderColor: colors.critBg, backgroundColor: colors.critBg },
  danger: { borderColor: colors.crit },
  accent: { flex: 1, borderColor: colors.accent, backgroundColor: colors.accent },
  navy: { flex: 1, borderColor: colors.navy, backgroundColor: colors.navy },
});
