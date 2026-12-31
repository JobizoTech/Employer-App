import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/features/auth/api/errors';
import { useReviewShiftMutation, type ShiftLog } from '@/redux/apiSlices/shiftLogApi';
import {
  AppText,
  Button,
  ErrorBanner,
  Icon,
  TextField,
  useToast,
} from '@/shared/components';
import type { IconName } from '@/shared/components/Icon';
import { colors, radius, spacing } from '@/theme';
import { clockOf, dayOf, hoursOf, money } from '../format';

type Props = { log: ShiftLog; onClose: () => void };

// The reason is sent to the server exactly as written here.
const CATEGORIES: { label: string; icon: IconName }[] = [
  { label: 'Shift Not Performed', icon: 'userX' },
  { label: 'Unauthorized Shift Extension', icon: 'clockPlus' },
  { label: 'Late Arrival', icon: 'timer' },
  { label: 'Quality Concern', icon: 'thumbDown' },
  { label: 'Early Checkout', icon: 'exit' },
  { label: 'Others', icon: 'more' },
];
const MIN_COMMENT = 10;
const MAX_COMMENT = 250;

export function DisputeForm({ log, onClose }: Props) {
  const toast = useToast();
  const [reason, setReason] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [review, { isLoading }] = useReviewShiftMutation();

  const other = reason === 'Others';
  const ready = !!reason && (!other || comment.trim().length >= MIN_COMMENT);

  const submit = async () => {
    setError('');
    const result = await review({
      id: log.id,
      userId: log.userId,
      approved: 'DISPUTED',
      reason,
      // A comment typed for "Others" is not sent with another reason.
      comment: other ? comment.trim() : undefined,
    });
    if (result.data?.success) {
      toast('Shift has been successfully disputed.');
      onClose();
    } else {
      setError(
        result.data?.message ||
          (result.error
            ? errorMessage(result.error)
            : "Couldn't submit the dispute. Please try again."),
      );
    }
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <View style={styles.flag}>
          <Icon name="flag" size={20} color={colors.crit} />
        </View>
        <View style={styles.flex}>
          <AppText size={18} weight="bold">
            Dispute Shift
          </AppText>
          <AppText size={12} color={colors.muted}>
            Job ID {log.code}
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          disabled={isLoading}
          onPress={onClose}
          style={styles.close}
        >
          <Icon name="close" color={colors.muted} />
        </Pressable>
      </View>

      <View style={styles.summary}>
        <View style={styles.flex}>
          <AppText size={13} weight="bold">
            {log.name}
          </AppText>
          <AppText size={11} color={colors.muted}>
            {dayOf(log.start)} · {clockOf(log.checkIn) || '-'} –{' '}
            {clockOf(log.checkOut) || '-'} · {hoursOf(log.hours)} h
          </AppText>
        </View>
        <AppText size={13} weight="bold">
          {money(log.cost)}
        </AppText>
      </View>

      <AppText size={13} weight="bold">
        Dispute Category <AppText color={colors.crit}>*</AppText>
      </AppText>
      <View accessibilityRole="radiogroup" style={styles.grid}>
        {CATEGORIES.map(({ label, icon }) => {
          const selected = label === reason;
          return (
            <Pressable
              key={label}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => setReason(label)}
              style={[styles.option, selected && styles.selected]}
            >
              <Icon name={icon} size={20} color={selected ? colors.blue : colors.muted} />
              <AppText
                size={12}
                weight={selected ? 'bold' : 'regular'}
                color={selected ? colors.blue : colors.ink}
              >
                {label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {other && (
        <>
          <AppText size={13} weight="bold">
            Tell us more <AppText color={colors.crit}>*</AppText>
          </AppText>
          <TextField
            accessibilityLabel="Tell us more"
            placeholder="Describe the issue"
            value={comment}
            onChangeText={setComment}
            maxLength={MAX_COMMENT}
            multiline
            style={styles.comment}
          />
          <View style={styles.hint}>
            <AppText size={11} color={colors.muted}>
              Minimum {MIN_COMMENT} characters
            </AppText>
            <AppText size={11} color={colors.muted}>
              {comment.length}/{MAX_COMMENT}
            </AppText>
          </View>
        </>
      )}

      <ErrorBanner message={error} />
      <View style={styles.actions}>
        <View style={styles.flex}>
          <Button
            variant="secondary"
            label="Cancel"
            disabled={isLoading}
            onPress={onClose}
          />
        </View>
        <View style={styles.submit}>
          <Button
            label="Submit Dispute"
            disabled={!ready}
            loading={isLoading}
            onPress={submit}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 0 },
  content: { gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  flag: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.critBg,
  },
  close: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radius.button,
    backgroundColor: colors.panel,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  option: {
    // Two in a row.
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 68,
    gap: 6,
    justifyContent: 'space-between',
    padding: 10,
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: radius.button,
  },
  selected: { borderColor: colors.blue, backgroundColor: colors.blueTint },
  comment: { height: 72, paddingVertical: 10, textAlignVertical: 'top' },
  hint: { flexDirection: 'row', justifyContent: 'space-between' },
  actions: { flexDirection: 'row', gap: spacing.sm },
  submit: { flex: 2 },
});
