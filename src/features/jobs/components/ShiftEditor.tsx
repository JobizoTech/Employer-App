import { yupResolver } from '@hookform/resolvers/yup';
import { useController, useForm } from 'react-hook-form';
import { ScrollView, StyleSheet } from 'react-native';
import {
  BottomSheet,
  Button,
  DateField,
  FormField,
  TimeField,
} from '@/shared/components';
import { RHFTextField } from '@/shared/form/RHFTextField';
import { spacing } from '@/theme';
import { addDays, todayISO } from '@/utils/date';
import { MAX_DAYS_AHEAD, SHIFT_LIMITS } from '../constants';
import { formatDateTime, overlaps, shiftStart, type Shift } from '../shifts';
import { shiftSchema } from '../validation/schemas';

type Props = {
  /** The shift being edited. A new one has an empty id. */
  shift: Shift;
  profession: string;
  /** Used to block overlapping shifts. */
  otherShifts: Shift[];
  onSave: (shift: Shift) => void;
  onClose: () => void;
};

const digits = (text: string) => text.replace(/\D/g, '');
const decimal = (text: string) => text.replace(/[^0-9.]/g, '');

export function ShiftEditor({ shift, profession, otherShifts, onSave, onClose }: Props) {
  const { control, handleSubmit, setError } = useForm({
    resolver: yupResolver(shiftSchema),
    defaultValues: {
      professionName: profession,
      startDate: shift.date,
      startTime: shift.startTime,
      hours: shift.hours,
      professionals: shift.professionals,
      rate: shift.rate,
    },
  });
  const date = useController({ control, name: 'startDate' });
  const time = useController({ control, name: 'startTime' });
  const limits = SHIFT_LIMITS[profession] ?? SHIFT_LIMITS.Doctor;

  const save = handleSubmit(values => {
    const saved: Shift = {
      id: shift.id,
      date: values.startDate,
      startTime: values.startTime,
      hours: values.hours,
      professionals: values.professionals,
      rate: values.rate,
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
          label={`Hours (${limits.minHours} - ${limits.maxHours})`}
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
      </ScrollView>
      <Button label="Save shift" onPress={save} />
      <Button variant="secondary" label="Cancel" onPress={onClose} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
});
