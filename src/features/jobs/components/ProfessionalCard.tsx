import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { ApplicationType, JobApplication } from '@/redux/apiSlices/jobApi';
import { AppText } from '@/shared/components';
import { colors, radius, spacing } from '@/theme';
import { fromTimestamp, parseDate } from '@/utils/date';
import { CardButton, Moment } from './JobCard';

type Props = {
  item: JobApplication;
  status: ApplicationType;
  onCancel: (item: JobApplication) => void;
  /** Shows the job's summary. */
  onView: (item: JobApplication) => void;
  /** For buttons whose screen is not built yet. */
  onSoon: (title: string) => void;
};

const BADGE: Record<ApplicationType, string> = {
  UPCOMING: 'Accepted',
  ONGOING: 'On shift',
  FINISHED: 'Completed',
  CANCELLED: 'Cancelled',
};

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** How far a running job has got: hours for one day, else which day. */
function progress(start: number, end: number) {
  const done = Math.min(1, Math.max(0, (Date.now() - start) / (end - start || 1)));
  if (end - start < DAY) {
    const minutes = Math.round((done * (end - start)) / 60000);
    const total = Math.round((end - start) / HOUR);
    const text = `${Math.floor(minutes / 60)} hr ${minutes % 60} min of ${total} hr done`;
    return { done, text };
  }
  const day = (time: number) => parseDate(fromTimestamp(time).date).getTime();
  const daysFrom = (time: number) => Math.round((day(time) - day(start)) / DAY) + 1;
  const total = daysFrom(end);
  const today = Math.min(total, Math.max(1, daysFrom(Date.now())));
  return { done, text: `Day ${today} of ${total}` };
}

const initials = (name: string) =>
  name
    .replace(/^Dr\.?\s+/i, '')
    .split(/\s+/)
    .map(word => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export const ProfessionalCard = memo(function Card({
  item,
  status,
  onCancel,
  onView,
  onSoon,
}: Props) {
  const { name, start, end, code } = item;
  const cancelled = status === 'CANCELLED';
  const completed = status === 'FINISHED';
  // A cancelled card says why, in the server's words.
  const badge = completed ? '✓ Completed' : (cancelled && item.status) || BADGE[status];
  const running =
    status === 'ONGOING' && start !== null && end !== null ? progress(start, end) : null;
  const about = name ?? `job ${code}`;

  const button = (
    label: string,
    onPress: () => void,
    variant?: 'navy' | 'dangerFill',
  ) => <CardButton variant={variant} label={label} about={about} onPress={onPress} />;
  const profile = () => onSoon('View profile');

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Job details ${code}`}
        onPress={() => onView(item)}
        style={[styles.head, cancelled && styles.headCancelled]}
      >
        <View style={styles.flex}>
          <AppText size={14} weight="bold" color={colors.onDark}>
            {item.specialization}
          </AppText>
          <AppText size={12} color={colors.onDarkMuted}>
            Job ID {code}
          </AppText>
        </View>
        <View style={[styles.badge, completed && styles.badgeDone]}>
          <AppText
            size={11}
            weight="bold"
            color={completed ? colors.onDark : cancelled ? colors.crit : colors.navy}
          >
            {badge}
          </AppText>
        </View>
      </Pressable>

      <View style={styles.body}>
        <View style={styles.person}>
          <View style={styles.avatar}>
            <AppText size={13} weight="bold" color={colors.blue}>
              {name ? initials(name) : '–'}
            </AppText>
          </View>
          <View style={styles.flex}>
            <AppText size={11} color={colors.muted}>
              Professional name
            </AppText>
            <AppText size={16} weight="bold">
              {name ?? 'No professional assigned'}
            </AppText>
          </View>
        </View>

        <View style={styles.when}>
          <Moment label="Start date and time" at={start} />
          <AppText size={11} weight="bold" color={colors.blue}>
            →
          </AppText>
          <Moment label="End date and time" at={end} end />
        </View>

        {running && (
          <>
            <View accessibilityLabel={running.text} style={styles.track}>
              <View style={[styles.bar, { width: `${running.done * 100}%` }]} />
            </View>
            <AppText size={11} color={colors.muted}>
              {running.text}
            </AppText>
          </>
        )}

        <View style={styles.actions}>
          {(status === 'UPCOMING' || status === 'ONGOING') && (
            <>
              {button('Cancel', () => onCancel(item), 'dangerFill')}
              {!!name && button('View profile', profile, 'navy')}
            </>
          )}
          {completed && (
            <>
              {!!name && button('☆ Rate', () => onSoon('Rate'))}
              {button('View job', () => onView(item), 'navy')}
            </>
          )}
          {cancelled && (
            <>
              {button('Post again', () => onSoon('Post again'), 'navy')}
              {!!name && button('View profile', profile)}
            </>
          )}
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
  headCancelled: { backgroundColor: colors.cancelled },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors.surface,
  },
  badgeDone: { backgroundColor: colors.good },
  body: { gap: 10, padding: 14, paddingTop: 12 },
  person: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blueTint,
  },
  when: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radius.button,
    backgroundColor: colors.panel,
  },
  track: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
    backgroundColor: colors.line,
  },
  bar: { height: '100%', backgroundColor: colors.good },
  actions: { flexDirection: 'row', gap: spacing.sm },
});
