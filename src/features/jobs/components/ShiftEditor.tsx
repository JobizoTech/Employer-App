import { yupResolver } from '@hookform/resolvers/yup';
import { useController, useForm } from 'react-hook-form';
import { ScrollView, StyleSheet } from 'react-native';
import {
  BottomSheet,
  Button,
  DateField,
  FormField,
  RadioGroup,
  TimeField,
} from '@/shared/components';
import { RHFTextField } from '@/shared/form/RHFTextField';
import { spacing } from '@/theme';
import { addDays, todayISO } from '@/utils/date';
import { MAX_DAYS_AHEAD } from '../constants';
import { formatDateTime, overlaps, shiftStart, type Shift } from '../shifts';
import { shiftSchema, type JobRules } from '../validation/schemas';

type Props = {
  shift: Shift;
  profession: string;
  rules: JobRules;
  /** Used to block overlapping shifts. */
  otherShifts: Shift[];
  onSave: (shift: Shift) => void;
  onClose: () => void;
};

const digits = (text: string) => text.replace(/\D/g, '');
const decimal = (text: string) => text.replace(/[^0-9.]/g, '');

export function ShiftEditor({
  shift,
  profession,
  rules,
  otherShifts,
  onSave,
  onClose,
}: Props) {
  const { control, handleSubmit, setError } = useForm({
    resolver: yupResolver(shiftSchema),
    context: { rules },
    defaultValues: {
      professionName: profession,
      startDate: shift.date,
      startTime: shift.startTime,
      hours: shift.hours,
      professionals: shift.professionals,
      rate: shift.rate,
      campDuty: shift.campDuty,
    },
  });
  const date = useController({ control, name: 'startDate' });
  const time = useController({ control, name: 'startTime' });
  const campDuty = useController({ control, name: 'campDuty' });

  const save = handleSubmit(values => {
    const saved: Shift = {
      id: shift.id,
      date: values.startDate,
      startTime: values.startTime,
      hours: values.hours,
      professionals: values.professionals,
      rate: values.rate,
      campDuty: values.campDuty,
    };
    const clash = otherShifts.find(other => overlaps(saved, other));
    if (clash) {
      setError('startTime', {
        message: `Overlaps the shift starting ${formatDateTime(shiftStart(clash))}`,
      });
      return;
    }
    onSave(saved);
  });

  return (
    <BottomSheet
      title={shift.id ? 'Edit shift' : 'Add new shift'}
      visible
      onClose={onClose}
    >
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <FormField label="Date" error={date.fieldState.error?.message} required>
          <DateField
            title="Date"
            value={date.field.value}
            onChange={date.field.onChange}
            min={todayISO()}
            max={addDays(todayISO(), MAX_DAYS_AHEAD)}
            invalid={!!date.fieldState.error}
          />
        </FormField>
        <FormField label="Start Time" error={time.fieldState.error?.message} required>
          <TimeField
            title="Start Time"
            value={time.field.value}
            onChange={time.field.onChange}
            date={date.field.value}
            invalid={!!time.fieldState.error}
          />
        </FormField>
        <RHFTextField
          control={control}
          name="hours"
          label={`Hours (${rules.minHours} - ${rules.maxHours})`}
          keyboardType="decimal-pad"
          format={decimal}
          required
        />
        <RHFTextField
          control={control}
          name="professionals"
          label="Professionals"
          keyboardType="number-pad"
          format={digits}
          required
        />
        <RHFTextField
          control={control}
          name="rate"
          label="Rate / hour (₹)"
          keyboardType="decimal-pad"
          format={decimal}
          required
        />
        <FormField label="Camp Duty">
          <RadioGroup
            options={[
              { value: 'yes', label: 'Yes' },
              { value: 'no', label: 'No' },
            ]}
            value={campDuty.field.value ? 'yes' : 'no'}
            onChange={answer => campDuty.field.onChange(answer === 'yes')}
          />
        </FormField>
      </ScrollView>
      <Button label="Save shift" onPress={save} />
      <Button variant="secondary" label="Cancel" onPress={onClose} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
});
