import { useState } from 'react';
import { useController, type UseFormReturn } from 'react-hook-form';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { AppText, Button, FieldError, useToast } from '@/shared/components';
import { colors, radius, sizes, spacing } from '@/theme';
import {
  byStart,
  formatDateTime,
  newShiftId,
  shiftEnd,
  shiftStart,
  type Shift,
} from '../shifts';
import type { JobRules, PostJobValues } from '../validation/schemas';
import { ShiftEditor } from './ShiftEditor';
import { StepCard } from './StepCard';

type Props = { form: UseFormReturn<PostJobValues>; rules: JobRules };

export function ShiftManagementStep({ form, rules }: Props) {
  const { control, setValue, getValues, clearErrors } = form;
  const { field, fieldState } = useController({ control, name: 'shifts' });
  // The shift open in the sheet, or null when the sheet is closed.
  const [editing, setEditing] = useState<Shift | null>(null);
  const toast = useToast();
  const shifts = field.value;

  const update = (next: Shift[], message: string) => {
    field.onChange(next);
    setValue('shiftsEdited', true);
    clearErrors('shifts');
    toast(message);
  };

  // A new shift starts with the answers from the scheduling step.
  const add = () => {
    const { startDate, startTime, hours, professionals, rate, campDuty } = getValues();
    setEditing({
      id: '',
      date: startDate,
      startTime,
      hours,
      professionals,
      rate,
      campDuty,
    });
  };

  const save = (shift: Shift) => {
    const isNew = !shift.id;
    const others = shifts.filter(item => item.id !== shift.id);
    const saved = isNew ? { ...shift, id: newShiftId() } : shift;
    update([...others, saved].sort(byStart), isNew ? 'Shift added' : 'Shift updated');
    setEditing(null);
  };

  const remove = (shift: Shift) =>
    Alert.alert('Delete this shift?', 'This shift will be removed from the job.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          update(
            shifts.filter(item => item.id !== shift.id),
            'Shift deleted',
          ),
      },
    ]);

  return (
    <StepCard
      icon="jobs"
      title="Shift Management"
      action={
        <Pressable accessibilityRole="button" onPress={add} style={styles.add}>
          <AppText size={13} weight="bold" color={colors.onDark}>
            + Add New Shift
          </AppText>
        </Pressable>
      }
    >
      {shifts.length === 0 && (
        <View style={styles.empty}>
          <AppText size={13} weight="bold" color={colors.muted} center>
            No shifts have been created yet.
          </AppText>
          <AppText size={13} color={colors.muted} center>
            Go back to create your first shift or tap "Add New Shift" to add manually.
          </AppText>
        </View>
      )}

      {shifts.map(shift => (
        <View key={shift.id} style={styles.shift}>
          <View style={styles.details}>
            <Detail label="Start Date & Time" value={formatDateTime(shiftStart(shift))} />
            <Detail label="End Date & Time" value={formatDateTime(shiftEnd(shift))} />
            <Detail label="No. of Professionals" value={shift.professionals} />
            <Detail
              label="Rate Offered"
              value={`₹${Number(shift.rate).toLocaleString('en-IN')}/hr`}
            />
            <Detail label="Camp Duty" value={shift.campDuty ? 'Yes' : 'No'} />
          </View>
          <View style={styles.actions}>
            <View style={styles.action}>
              <Button
                variant="secondary"
                label="Edit"
                onPress={() => setEditing(shift)}
              />
            </View>
            <View style={styles.action}>
              <Button variant="secondary" label="Delete" onPress={() => remove(shift)} />
            </View>
          </View>
        </View>
      ))}

      {fieldState.error?.message && <FieldError message={fieldState.error.message} />}

      {editing && (
        <ShiftEditor
          shift={editing}
          profession={getValues('professionName') ?? ''}
          rules={rules}
          otherShifts={shifts.filter(item => item.id !== editing.id)}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
    </StepCard>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detail}>
      <AppText size={11} color={colors.muted}>
        {label}
      </AppText>
      <AppText size={13} weight="bold">
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  add: {
    minHeight: sizes.touch,
    paddingHorizontal: 14,
    borderRadius: radius.input,
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  empty: { gap: spacing.xs, paddingVertical: 10 },
  shift: {
    gap: spacing.md,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.button,
  },
  details: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md },
  detail: { width: '50%', paddingRight: spacing.sm },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1 },
});
