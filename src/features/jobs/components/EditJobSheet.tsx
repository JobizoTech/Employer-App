import { yupResolver } from '@hookform/resolvers/yup';
import { skipToken } from '@reduxjs/toolkit/query/react';
import { useEffect, useState } from 'react';
import { useController, useForm, useWatch } from 'react-hook-form';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/features/auth/api/errors';
import {
  useJobCostQuery,
  useJobDetailsQuery,
  useMinRateQuery,
  useProfessionHoursQuery,
  useUpdateJobMutation,
  type JobChanges,
  type JobDetails,
  type OpenJob,
} from '@/redux/apiSlices/jobApi';
import {
  AppText,
  BottomSheet,
  Button,
  DateField,
  ErrorBanner,
  FormField,
  RadioGroup,
  TextLink,
  TimeField,
  useToast,
} from '@/shared/components';
import { RHFTextField } from '@/shared/form/RHFTextField';
import { colors, radius, spacing } from '@/theme';
import {
  addDays,
  formatDate,
  formatTime,
  fromMinutes,
  fromTimestamp,
  todayISO,
  toMinutes,
} from '@/utils/date';
import { MAX_DAYS_AHEAD } from '../constants';
import { editJobSchema, type EditJobValues, type JobRules } from '../validation/schemas';

const digits = (text: string) => text.replace(/\D/g, '');
const decimal = (text: string) => text.replace(/[^0-9.]/g, '');

type Props = { job: OpenJob; onClose: () => void };

export function EditJobSheet({ job, onClose }: Props) {
  // The list does not say which branch, profession and so on the job is for.
  const details = useJobDetailsQuery(job.id);
  const choices = details.data?.choices;
  const rate = useMinRateQuery(choices ?? skipToken);
  const hours = useProfessionHoursQuery(choices?.profession || skipToken);

  const error = details.error ?? rate.error ?? hours.error;
  const rules =
    rate.data !== undefined && hours.data
      ? { minRate: rate.data, ...hours.data }
      : undefined;

  if (details.data && rules) {
    return <EditForm job={job} details={details.data} rules={rules} onClose={onClose} />;
  }

  return (
    <BottomSheet title={`Edit Job: ${job.code}`} visible onClose={onClose}>
      {error ? (
        <>
          <ErrorBanner message={errorMessage(error)} />
          <TextLink
            label="Try again"
            onPress={() => {
              details.refetch();
              if (rate.isError) {
                rate.refetch();
              }
              if (hours.isError) {
                hours.refetch();
              }
            }}
          />
        </>
      ) : (
        <ActivityIndicator color={colors.blue} />
      )}
      <Button variant="secondary" label="Cancel" onPress={onClose} />
    </BottomSheet>
  );
}

type FormProps = Props & { details: JobDetails; rules: JobRules };

function initialValues(job: OpenJob, details: JobDetails): EditJobValues {
  const start = job.start === null ? undefined : fromTimestamp(job.start);
  const rate = String(job.rate || '');
  const hours = String(job.hours || '');
  return {
    professionName: details.professionName,
    filled: job.filled,
    originalDate: start?.date ?? '',
    originalTime: start?.time ?? '',
    originalRate: rate,
    originalHours: hours,
    professionals: String(job.required || ''),
    hours,
    rate,
    startDate: start?.date ?? '',
    startTime: start?.time ?? '',
    campDuty: job.campDuty,
  };
}

/** The server's total for the job with these values. */
function useTotal(details: JobDetails, values: EditJobValues) {
  const rate = Number(values.rate);
  const hours = Number(values.hours);
  const applicants = Number(values.professionals);
  const complete = rate > 0 && hours > 0 && applicants > 0 && !!values.startTime;
  const end = complete
    ? fromMinutes(toMinutes(values.startDate, values.startTime) + hours * 60).time
    : '';
  return useJobCostQuery(
    complete
      ? {
          choices: details.choices,
          jobs: [
            {
              rate,
              applicants,
              hours,
              startTime: values.startTime,
              endTime: end,
              days: details.days,
            },
          ],
        }
      : skipToken,
  );
}

function EditForm({ job, details, rules, onClose }: FormProps) {
  const [original] = useState(() => initialValues(job, details));
  const { control, handleSubmit } = useForm({
    resolver: yupResolver(editJobSchema),
    context: { rules },
    defaultValues: original,
    mode: 'onChange',
  });
  const date = useController({ control, name: 'startDate' });
  const time = useController({ control, name: 'startTime' });
  const campDuty = useController({ control, name: 'campDuty' });
  const values = useWatch({ control }) as EditJobValues;
  const [updateJob, { isLoading }] = useUpdateJobMutation();
  const toast = useToast();

  // Price the job once the user pauses, not on every key.
  const [priced, setPriced] = useState(original);
  const key = JSON.stringify(values);
  useEffect(() => {
    const timer = setTimeout(() => setPriced(JSON.parse(key)), 500);
    return () => clearTimeout(timer);
  }, [key]);
  const before = useTotal(details, original);
  const after = useTotal(details, priced);

  const close = () => {
    if (!isLoading) {
      onClose();
    }
  };

  const save = handleSubmit(async form => {
    const moved =
      form.startDate !== original.startDate || form.startTime !== original.startTime;
    const changes: Omit<JobChanges, 'jobId'> = {
      ...(moved && { startDate: form.startDate, startTime: form.startTime }),
      ...(form.hours !== original.hours && { shiftHours: Number(form.hours) }),
      ...(form.professionals !== original.professionals && {
        numberOfJobs: Number(form.professionals),
      }),
      ...(form.rate !== original.rate && { maxRate: Number(form.rate) }),
      ...(form.campDuty !== original.campDuty && { campDuty: form.campDuty }),
    };
    if (!Object.keys(changes).length) {
      toast('No changes to save');
      onClose();
      return;
    }
    try {
      const result = await updateJob({ jobId: job.id, ...changes }).unwrap();
      if (!result.success) {
        Alert.alert('Could not update the job', result.message || 'Please try again.');
        return;
      }
      toast(`${job.code} updated`);
      onClose();
    } catch (error) {
      const { noReply } = error as { noReply?: boolean };
      Alert.alert(
        noReply ? 'Update not confirmed' : 'Could not update the job',
        noReply
          ? 'The server did not reply. Pull down to refresh and check the job before trying again.'
          : errorMessage(error),
      );
    }
  });

  const money = (query: typeof before) =>
    query.currentData
      ? `₹${query.currentData.total.toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`
      : query.isFetching
      ? 'Calculating...'
      : '—';

  return (
    <BottomSheet title={`Edit Job: ${job.code}`} visible onClose={close}>
      <AppText size={12} color={colors.muted}>
        {job.specialization}
        {details.days > 1 ? ` · changes apply to all ${details.days} days` : ''}
      </AppText>
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <View style={styles.row}>
          <View style={styles.half}>
            <RHFTextField
              control={control}
              name="professionals"
              label="No. of Professional"
              keyboardType="number-pad"
              format={digits}
            />
          </View>
          <View style={styles.half}>
            <RHFTextField
              control={control}
              name="hours"
              label="No. of Hours"
              keyboardType="decimal-pad"
              format={decimal}
            />
          </View>
        </View>
        <View style={styles.row}>
          <View style={styles.half}>
            <FormField label="Start Date" error={date.fieldState.error?.message}>
              <DateField
                title="Start Date"
                value={date.field.value}
                onChange={date.field.onChange}
                min={todayISO()}
                max={addDays(todayISO(), MAX_DAYS_AHEAD)}
                invalid={!!date.fieldState.error}
              />
            </FormField>
          </View>
          <View style={styles.half}>
            <RHFTextField
              control={control}
              name="rate"
              label="Rate (₹/hour)"
              keyboardType="decimal-pad"
              format={decimal}
            />
          </View>
        </View>
        <View style={styles.row}>
          <View style={styles.half}>
            <FormField label="Start Time" error={time.fieldState.error?.message}>
              <TimeField
                title="Start Time"
                value={time.field.value}
                onChange={time.field.onChange}
                date={date.field.value}
                invalid={!!time.fieldState.error}
              />
            </FormField>
          </View>
          <View style={styles.half}>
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
          </View>
        </View>

        <View style={styles.cost}>
          <AppText size={13} weight="bold">
            Cost Summary
          </AppText>
          <AppText size={11} color={colors.muted}>
            (Inclusive of convenience fees and GST)
          </AppText>
          <CostRow label="Original Cost" amount={money(before)} />
          <CostRow label="New Cost" amount={money(after)} />
        </View>

        {!!job.updatedBy && (
          <AppText size={11} color={colors.muted}>
            Last Updated By: {job.updatedBy}
            {updatedOn(job.updatedAt)}
          </AppText>
        )}
      </ScrollView>

      <View style={styles.row}>
        <View style={styles.cancel}>
          <Button
            variant="secondary"
            label="Cancel"
            onPress={close}
            disabled={isLoading}
          />
        </View>
        <View style={styles.save}>
          <Button
            variant="navy"
            label="Save Changes"
            onPress={save}
            loading={isLoading}
          />
        </View>
      </View>
    </BottomSheet>
  );
}

/** " · Dec 30, 2026, 9:00 AM", or nothing if the server's value is not a time. */
function updatedOn(timestamp: string | null) {
  if (!Number(timestamp)) {
    return '';
  }
  const { date, time } = fromTimestamp(Number(timestamp));
  return ` · ${formatDate(date)}, ${formatTime(time)}`;
}

function CostRow({ label, amount }: { label: string; amount: string }) {
  return (
    <View style={styles.costRow}>
      <AppText size={13} color={colors.muted}>
        {label}
      </AppText>
      <AppText size={17} weight="bold">
        {amount}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  cost: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radius.button,
    backgroundColor: colors.panel,
  },
  costRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  cancel: { flex: 1 },
  save: { flex: 2 },
});
