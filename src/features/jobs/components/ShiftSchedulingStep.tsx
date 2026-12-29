import { useController, useWatch, type UseFormReturn } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  AppText,
  DateField,
  FormField,
  RadioGroup,
  TimeField,
} from '@/shared/components';
import { RHFTextField } from '@/shared/form/RHFTextField';
import { colors, radius, sizes, spacing } from '@/theme';
import { addDays, timeSlots, todayISO } from '@/utils/date';
import { MAX_DAYS_AHEAD, SHIFT_LIMITS, WEEKDAYS } from '../constants';
import { estimateShifts } from '../shifts';
import type { PostJobValues } from '../validation/schemas';
import { StepCard } from './StepCard';

const digits = (text: string) => text.replace(/\D/g, '');
const decimal = (text: string) => text.replace(/[^0-9.]/g, '');

export function ShiftSchedulingStep({ form }: { form: UseFormReturn<PostJobValues> }) {
  const { control, setValue, getValues, clearErrors } = form;
  const values = useWatch({ control }) as PostJobValues;
  const shiftType = useController({ control, name: 'shiftType' });
  const campDuty = useController({ control, name: 'campDuty' });
  const startDate = useController({ control, name: 'startDate' });
  const endDate = useController({ control, name: 'endDate' });
  const weekdays = useController({ control, name: 'weekdays' });
  const startTime = useController({ control, name: 'startTime' });

  const multiple = values.shiftType === 'multiple';
  const limits = SHIFT_LIMITS[values.professionName ?? ''] ?? SHIFT_LIMITS.Doctor;
  const estimate = estimateShifts(values);
  const today = todayISO();

  const changeStartDate = (date: string) => {
    startDate.field.onChange(date);
    if (getValues('endDate') < date) {
      setValue('endDate', date);
    }
    // A time picked for another day may already have passed today.
    const slots = timeSlots(date);
    if (!slots.includes(getValues('startTime'))) {
      setValue('startTime', slots[0] ?? '');
    }
    clearErrors(['startDate', 'endDate', 'weekdays', 'startTime']);
  };

  const toggleDay = (day: number) => {
    const current = weekdays.field.value;
    weekdays.field.onChange(
      current.includes(day) ? current.filter(item => item !== day) : [...current, day],
    );
    clearErrors('weekdays');
  };

  return (
    <StepCard icon="clock" title="Shift Scheduling">
      <FormField label="Shift Type">
        <RadioGroup
          options={[
            { value: 'one', label: '1 Day Job' },
            { value: 'multiple', label: 'Multiple Days Job' },
          ]}
          value={shiftType.field.value}
          onChange={type => {
            shiftType.field.onChange(type);
            clearErrors(['endDate', 'weekdays']);
          }}
        />
      </FormField>
      <RHFTextField
        control={control}
        name="professionals"
        label="No of Professionals"
        placeholder="Enter number of professionals"
        keyboardType="number-pad"
        format={digits}
        required
      />
      <RHFTextField
        control={control}
        name="rate"
        label="Rate Offered (per hour)"
        placeholder="₹ Enter Rate Offered (per hour)"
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

      <View style={styles.box}>
        <AppText size={13} weight="bold">
          {multiple ? 'Multiple Days Job Scheduling' : '1 Day Job Scheduling'}
        </AppText>

        <FormField
          label="Start Date"
          error={startDate.fieldState.error?.message}
          required
        >
          <DateField
            title="Start Date"
            value={startDate.field.value}
            onChange={changeStartDate}
            min={today}
            max={addDays(today, MAX_DAYS_AHEAD)}
            invalid={!!startDate.fieldState.error}
          />
        </FormField>

        {multiple && (
          <>
            <FormField
              label="End Date"
              error={endDate.fieldState.error?.message}
              required
            >
              <DateField
                title="End Date"
                value={endDate.field.value}
                onChange={date => {
                  endDate.field.onChange(date);
                  clearErrors(['endDate', 'weekdays']);
                }}
                min={startDate.field.value}
                max={addDays(startDate.field.value, MAX_DAYS_AHEAD)}
                invalid={!!endDate.fieldState.error}
              />
            </FormField>
            <FormField
              label="Recurring Schedule Days"
              hint="All days selected by default. Tap to unselect."
              error={weekdays.fieldState.error?.message}
            >
              <View style={styles.days}>
                {WEEKDAYS.map(day => {
                  const selected = weekdays.field.value.includes(day.value);
                  return (
                    <Pressable
                      key={day.value}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => toggleDay(day.value)}
                      style={[styles.day, selected && styles.daySelected]}
                    >
                      <AppText
                        size={13}
                        weight="semibold"
                        color={selected ? colors.onDark : colors.ink}
                      >
                        {day.label}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            </FormField>
          </>
        )}

        <FormField
          label="Start Time"
          error={startTime.fieldState.error?.message}
          required
        >
          <TimeField
            title="Start Time"
            value={startTime.field.value}
            onChange={time => {
              startTime.field.onChange(time);
              clearErrors('startTime');
            }}
            date={startDate.field.value}
            invalid={!!startTime.fieldState.error}
          />
        </FormField>
        <RHFTextField
          control={control}
          name="hours"
          label={`No. of Hours (${limits.minHours} - ${limits.maxHours})`}
          placeholder={`Enter duration between ${limits.minHours}-${limits.maxHours} hrs`}
          keyboardType="decimal-pad"
          format={decimal}
          required
        />
      </View>

      <View style={styles.summary}>
        <AppText weight="bold" color={colors.good}>
          Shift Summary
        </AppText>
        <AppText size={13} color={colors.good}>
          {estimate.count} Shift{estimate.count === 1 ? '' : 's'} will be posted
        </AppText>
        <AppText size={13} color={colors.good}>
          Estimated Charges: ₹{Math.round(estimate.charges).toLocaleString('en-IN')}
        </AppText>
      </View>
    </StepCard>
  );
}

const styles = StyleSheet.create({
  box: {
    gap: 12,
    padding: 12,
    borderRadius: radius.button,
    backgroundColor: colors.infoBg,
  },
  days: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  day: {
    minWidth: 46,
    minHeight: sizes.touch,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  daySelected: { backgroundColor: colors.blue, borderColor: colors.blue },
  summary: {
    gap: spacing.xs,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.good,
    borderRadius: radius.button,
    backgroundColor: colors.goodBg,
  },
});
