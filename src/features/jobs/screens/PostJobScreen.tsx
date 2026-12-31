import { yupResolver } from '@hookform/resolvers/yup';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { errorMessage } from '@/features/auth/api/errors';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import type { ScreenProps } from '@/navigation/types';
import {
  useLazyBranchCreditQuery,
  useLazyBranchStatusQuery,
} from '@/redux/apiSlices/jobApi';
import {
  AppHeader,
  AppText,
  Button,
  Dialog,
  ErrorBanner,
  Icon,
  Screen,
  StepProgress,
  TextLink,
  useToast,
} from '@/shared/components';
import { colors, radius, spacing } from '@/theme';
import { CostStep } from '../components/CostStep';
import { DescriptionStep } from '../components/DescriptionStep';
import { JobPosted } from '../components/JobPosted';
import { PocStep } from '../components/PocStep';
import { PreviousJobs } from '../components/PreviousJobs';
import { ProfessionalDetailsStep } from '../components/ProfessionalDetailsStep';
import { ShiftManagementStep } from '../components/ShiftManagementStep';
import { ShiftSchedulingStep } from '../components/ShiftSchedulingStep';
import { useJobDraft } from '../draft';
import { blockingReasons, creditError, useJobCost, useJobRules } from '../rules';
import { generateShifts, scheduleKey } from '../shifts';
import { usePostJobs } from '../usePostJobs';
import { postJobSchema, STEP_FIELDS, type JobRules } from '../validation/schemas';

// "action" is the main button of each step.
const STEPS = [
  { title: 'Professional Details', action: 'Next' },
  { title: 'Shift Scheduling', action: 'Generate Shifts' },
  { title: 'Shift Management', action: 'Next' },
  { title: 'POC & On-Site Facilities', action: 'Next' },
  { title: 'Job Description', action: 'Next' },
  { title: 'Cost Details', action: 'Post a Job!' },
];

export function PostJobScreen({ navigation, route }: ScreenProps<'PostJob'>) {
  const [context] = useState(() => ({} as { rules?: JobRules }));
  const form = useForm({
    context,
    resolver: yupResolver(postJobSchema),
    defaultValues: postJobSchema.getDefault(),
    mode: 'onTouched',
  });
  const jobRules = useJobRules(form);
  const { rules } = jobRules;
  useEffect(() => {
    context.rules = rules;
  }, [context, rules]);
  const [loadBranchStatus, branchStatus] = useLazyBranchStatusQuery();
  const [loadCredit, branchCredit] = useLazyBranchCreditQuery();
  const [step, setStep] = useState(0);
  const [posted, setPosted] = useState(false);
  const jobPosting = usePostJobs(form);
  const [submitting, setSubmitting] = useState(false);
  // Set at once, so a second tap cannot post the same jobs again.
  const busy = useRef(false);
  const [showPrevious, setShowPrevious] = useState(!!route.params?.showPrevious);
  const toast = useToast();
  const { title, action } = STEPS[step];
  const first = step === 0;
  const last = step === STEPS.length - 1;
  const cost = useJobCost(form, last);
  // A draft is kept from the moment a branch is chosen.
  const hasDraft = !!useWatch({ control: form.control, name: 'branch' });
  const draft = useJobDraft(form, {
    step,
    codes: jobPosting.codes,
    unconfirmed: jobPosting.unconfirmed,
    paused: posted || submitting,
    onRestore: saved => {
      setStep(saved.step);
      jobPosting.restore(saved);
      toast('Draft restored');
    },
  });

  const [askingToClose, setAskingToClose] = useState(false);

  const requestClose = useCallback(() => {
    if (!form.getValues('branch')) {
      navigation.goBack();
      return;
    }
    setAskingToClose(true);
  }, [form, navigation]);

  const leave = () => {
    setAskingToClose(false);
    navigation.goBack();
  };

  const createShifts = () => {
    const values = form.getValues();
    const key = scheduleKey(values);
    const goToShifts = () => {
      form.clearErrors('shifts');
      setStep(2);
    };

    const replace = () => {
      const shifts = generateShifts(values);
      form.setValue('shifts', shifts);
      form.setValue('generatedFrom', key);
      form.setValue('shiftsEdited', false);
      toast(`${shifts.length} shift${shifts.length === 1 ? '' : 's'} generated`);
      goToShifts();
    };

    const keep = () => {
      form.setValue('generatedFrom', key);
      goToShifts();
    };

    if (!values.shifts.length) {
      replace();
    } else if (values.generatedFrom === key) {
      goToShifts();
    } else if (!values.shiftsEdited) {
      replace();
    } else {
      Alert.alert(
        'Replace your shift changes?',
        'You edited the shift list yourself. New shifts will replace those changes.',
        [
          { text: 'Replace with new shifts', onPress: replace },
          { text: 'Keep my shifts', onPress: keep },
          { text: 'Cancel', style: 'cancel' },
        ],
      );
    }
  };

  // Checks every step again and opens the first one with a problem.
  const post = async () => {
    for (const [index, fields] of STEP_FIELDS.entries()) {
      if (!(await form.trigger(fields))) {
        setStep(index);
        toast('Please fix the highlighted fields', 'error');
        return;
      }
    }
    const total = cost.query.currentData?.total;
    if (total === undefined) {
      toast('The cost is not loaded yet.', 'error');
      cost.query.refetch();
      return;
    }

    const branch = form.getValues('branch');
    let status;
    let credit;
    try {
      status = await loadBranchStatus(branch).unwrap();

      credit = await loadCredit(branch)
        .unwrap()
        .catch(error => {
          if (!errorMessage(error).includes('Int cannot represent')) {
            throw error;
          }
          return null;
        });
    } catch (error) {
      toast(errorMessage(error), 'error');
      return;
    }
    const reasons = blockingReasons(status);
    if (reasons.length) {
      Alert.alert('Job Posting Disabled', reasons.join('\n\n'));
      return;
    }
    const overLimit = credit && creditError(credit, total);
    if (overLimit) {
      Alert.alert('Credit Limit Exceeded', overLimit);
      return;
    }
    if (await jobPosting.send()) {
      setPosted(true);
    }
  };

  const submit = async () => {
    if (busy.current) {
      return;
    }
    busy.current = true;
    setSubmitting(true);
    try {
      await post();
    } finally {
      busy.current = false;
      setSubmitting(false);
    }
  };

  const next = async () => {
    if (last) {
      await submit();
      return;
    }
    if (!(await form.trigger(STEP_FIELDS[step], { shouldFocus: true }))) {
      return;
    }
    // The next step needs the rate and hours limits.
    if (step === 0 && !rules) {
      if (jobRules.error) {
        toast(errorMessage(jobRules.error), 'error');
        jobRules.retry();
      }
      return;
    }
    if (step === 1) {
      createShifts();
      return;
    }
    setStep(step + 1);
  };

  const postAnother = () => {
    form.reset(postJobSchema.getDefault());
    jobPosting.clear();
    setStep(0);
    setPosted(false);
  };

  // Android back and the iOS swipe should not skip the steps or the warning.
  useEffect(() => {
    // The swipe would close the screen without asking about the draft.
    navigation.setOptions({ gestureEnabled: posted || (first && !hasDraft) });
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (posted || !navigation.isFocused()) {
        return false;
      }
      // Leaving while jobs are being sent would hide what happened to them.
      if (!submitting) {
        if (first) {
          requestClose();
        } else {
          setStep(step - 1);
        }
      }
      return true;
    });
    return () => subscription.remove();
  }, [navigation, step, first, posted, submitting, hasDraft, requestClose]);

  // Shown for a moment while the draft is read from the phone.
  if (!draft.ready) {
    return (
      <Screen muted header={<AppHeader title="New Locum Job Posting" />}>
        <ActivityIndicator color={colors.blue} />
      </Screen>
    );
  }

  if (posted) {
    return (
      <JobPosted
        codes={jobPosting.codes}
        onViewJob={() => navigation.popTo('Main', { screen: 'Jobs' })}
        onPostAnother={postAnother}
        onClose={navigation.goBack}
      />
    );
  }

  return (
    <Screen
      // A new key starts each step at the top.
      key={step}
      muted
      header={
        <>
          <AppHeader
            title="New Locum Job Posting"
            subtitle={hasDraft ? 'Draft saved' : 'New draft'}
            onClose={submitting ? undefined : requestClose}
          />
          <StepProgress label={title} step={step + 1} total={STEPS.length} />
        </>
      }
      footer={
        <>
          <View style={styles.cancel}>
            <Button
              variant="secondary"
              label={first ? 'Cancel' : 'Back'}
              onPress={first ? requestClose : () => setStep(step - 1)}
              disabled={submitting}
            />
          </View>
          <View style={styles.next}>
            <Button
              label={action}
              onPress={next}
              loading={
                submitting ||
                (first && jobRules.isFetching) ||
                (last && cost.query.isFetching) ||
                branchStatus.isFetching ||
                branchCredit.isFetching
              }
            />
          </View>
        </>
      }
    >
      {jobPosting.codes.length > 0 && (
        <ErrorBanner
          message={`Already posted: ${jobPosting.codes.join(
            ', ',
          )}. Only the shifts still listed will be sent, so do not add those again.`}
        />
      )}
      {jobPosting.unconfirmed && !submitting && (
        <ErrorBanner message="A job may already have been posted. Check your jobs on the website before posting again." />
      )}
      {(step === 1 || step === 2) && !rules && !!jobRules.error && (
        <>
          <ErrorBanner message={errorMessage(jobRules.error)} />
          <TextLink label="Try again" onPress={jobRules.retry} />
        </>
      )}
      {first && (
        <>
          <Pressable
            accessibilityRole="button"
            onPress={() => setShowPrevious(true)}
            style={styles.previous}
          >
            <Icon name="clock" size={20} color={colors.blue} />
            <AppText weight="bold" color={colors.blue} style={styles.previousLabel}>
              Previously Posted Jobs
            </AppText>
            <View style={styles.chevron}>
              <Icon name="chevronDown" size={20} color={colors.blue} />
            </View>
          </Pressable>
          <ProfessionalDetailsStep form={form} />
          {showPrevious && (
            <PreviousJobs form={form} onClose={() => setShowPrevious(false)} />
          )}
        </>
      )}
      {step === 1 && rules && <ShiftSchedulingStep form={form} rules={rules} />}
      {step === 2 && rules && <ShiftManagementStep form={form} rules={rules} />}
      {step === 3 && <PocStep form={form} />}
      {step === 4 && <DescriptionStep form={form} />}
      {step === 5 && <CostStep {...cost} />}
      <Dialog
        visible={askingToClose}
        title="Discard draft?"
        text="Your job is saved as a draft. Keep it for later, or discard it now."
        onDismiss={() => setAskingToClose(false)}
        actions={[
          {
            label: 'Keep editing',
            variant: 'secondary',
            onPress: () => setAskingToClose(false),
          },
          { label: 'Save draft and exit', variant: 'navy', onPress: leave },
          {
            label: 'Discard',
            variant: 'danger',
            onPress: () => {
              draft.discard();
              leave();
            },
          },
        ]}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  cancel: { flex: 1 },
  next: { flex: 2 },
  previous: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 52,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.button,
    backgroundColor: colors.infoBg,
  },
  previousLabel: { flex: 1 },
  chevron: { transform: [{ rotate: '-90deg' }] },
});
