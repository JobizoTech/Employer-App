import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { errorMessage } from '@/features/auth/api/errors';
import {
  useCancelApplicationMutation,
  useCancelJobMutation,
  type JobApplication,
  type OpenJob,
} from '@/redux/apiSlices/jobApi';
import {
  AppText,
  BottomSheet,
  Button,
  FieldError,
  FormField,
  RadioGroup,
  SelectField,
  TextField,
  useToast,
} from '@/shared/components';
import { colors, spacing } from '@/theme';

const REASONS = [
  'In-house professionals assigned',
  'Professional found untrained',
  'Shift postponed',
  'Posted by mistake',
  'Others',
].map(reason => ({ value: reason, label: reason }));

/** A whole open job, or one professional on an accepted or ongoing job. */
export type CancelTarget =
  | { job: OpenJob }
  | { application: JobApplication; kind: 'Accepted' | 'Ongoing' };

type Props = {
  target: CancelTarget;
  onClose: () => void;
  /** Called after a professional was cancelled. */
  onCancelled: () => void;
};

export function CancelJobSheet({ target, onClose, onCancelled }: Props) {
  const [reason, setReason] = useState('');
  const [comment, setComment] = useState('');
  const [scope, setScope] = useState<'all' | 'pending'>('pending');
  const [errors, setErrors] = useState<{ reason?: string; comment?: string }>({});
  const [cancelJob, jobRequest] = useCancelJobMutation();
  const [cancelApplication, applicationRequest] = useCancelApplicationMutation();
  const isLoading = jobRequest.isLoading || applicationRequest.isLoading;
  const toast = useToast();

  // With someone already accepted, the employer chooses what to cancel.
  const job = 'job' in target ? target.job : undefined;
  const hasAccepted = !!job && job.filled > 0;
  const title = 'job' in target ? 'Open' : target.kind;
  const about =
    'job' in target
      ? `Job ID ${target.job.code}`
      : [target.application.name, `Job ID ${target.application.code}`]
          .filter(Boolean)
          .join(' · ');
  const needsComment = reason === 'Others';
  // Closing while the request is out would hide the result.
  const close = () => {
    if (!isLoading) {
      onClose();
    }
  };

  const confirm = async () => {
    const found = {
      reason: reason ? undefined : 'Please select one reason',
      comment:
        needsComment && comment.trim().length < 8
          ? 'Please provide a comment of at least 8 characters'
          : undefined,
    };
    setErrors(found);
    if (found.reason || found.comment) {
      return;
    }
    const keepAccepted = hasAccepted && scope === 'pending';
    try {
      const details = { reason, comment: comment.trim() };
      const done = await ('job' in target
        ? cancelJob({ job: target.job.id, keepAccepted, ...details })
        : cancelApplication({ application: target.application.id, ...details })
      ).unwrap();
      if (!done) {
        Alert.alert('Could not cancel the job', 'The server did not cancel it.');
        return;
      }
      if ('job' in target) {
        toast(
          keepAccepted
            ? 'Unfilled positions cancelled'
            : `Job ${target.job.code} cancelled`,
        );
        onClose();
      } else {
        const { name, code } = target.application;
        toast(`${name ?? 'Professional'} cancelled for ${code}`);
        onClose();
        onCancelled();
      }
    } catch (error) {
      const { noReply } = error as { noReply?: boolean };
      Alert.alert(
        noReply ? 'Cancellation not confirmed' : 'Could not cancel the job',
        noReply
          ? 'The server did not reply. Pull down to refresh and check the job before trying again.'
          : errorMessage(error),
      );
    }
  };

  return (
    <BottomSheet visible onClose={close}>
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <View style={styles.icon}>
          <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
            <Path
              d="M12 9v4M12 17h.01M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"
              stroke={colors.crit}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </View>
        <AppText size={18} weight="bold" center>
          Cancel {title} Job
        </AppText>
        <AppText size={13} color={colors.muted} center>
          Are you sure you want to cancel this {title.toLowerCase()} job? This action
          cannot be undone.
          {'\n'}
          {about}
        </AppText>

        {job && hasAccepted && (
          <FormField label={`What to cancel? (${job.filled} already accepted)`}>
            <RadioGroup
              options={[
                { value: 'pending', label: 'Pending positions' },
                { value: 'all', label: 'All offers' },
              ]}
              value={scope}
              onChange={setScope}
            />
          </FormField>
        )}

        <FormField label="Reason for cancellation" error={errors.reason} required>
          <SelectField
            title="Reason for cancellation"
            placeholder="Select Reason"
            value={reason}
            options={REASONS}
            onChange={value => {
              setReason(value);
              setErrors({});
            }}
            invalid={!!errors.reason}
          />
        </FormField>

        <FormField
          label={`Additional Comments${needsComment ? '' : ' (Optional)'}`}
          required={needsComment}
        >
          <TextField
            accessibilityLabel="Additional Comments"
            placeholder="Please provide any additional details..."
            multiline
            maxLength={250}
            value={comment}
            onChangeText={text => {
              setComment(text);
              setErrors({});
            }}
            invalid={!!errors.comment}
            style={styles.comment}
          />
          {errors.comment && <FieldError message={errors.comment} />}
        </FormField>
      </ScrollView>

      <View style={styles.actions}>
        <View style={styles.action}>
          <Button variant="secondary" label="No" onPress={close} disabled={isLoading} />
        </View>
        <View style={styles.action}>
          <Button label="Yes" onPress={confirm} loading={isLoading} />
        </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  icon: {
    alignSelf: 'center',
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.critBg,
  },
  comment: { height: 72, paddingVertical: 10, textAlignVertical: 'top' },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1 },
});
