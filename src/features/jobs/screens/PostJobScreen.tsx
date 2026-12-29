import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert, BackHandler, Pressable, StyleSheet, View } from 'react-native';
import type { ScreenProps } from '@/navigation/types';
import {
  AppHeader,
  AppText,
  Button,
  Icon,
  Screen,
  StepProgress,
  useToast,
} from '@/shared/components';
import { colors, radius, spacing } from '@/theme';
import { CostStep } from '../components/CostStep';
import { DescriptionStep } from '../components/DescriptionStep';
import { JobPosted } from '../components/JobPosted';
import { PocStep } from '../components/PocStep';
import { ProfessionalDetailsStep } from '../components/ProfessionalDetailsStep';
import { ShiftManagementStep } from '../components/ShiftManagementStep';
import { ShiftSchedulingStep } from '../components/ShiftSchedulingStep';
import { writeDescription } from '../description';
import { generateShifts, scheduleKey } from '../shifts';
import { postJobSchema, STEP_FIELDS } from '../validation/schemas';

// "action" is the main button of each step.
const STEPS = [
  { title: 'Professional Details', action: 'Next' },
  { title: 'Shift Scheduling', action: 'Generate Shifts' },
  { title: 'Shift Management', action: 'Next' },
  { title: 'POC & On-Site Facilities', action: 'Next' },
  { title: 'Job Description', action: 'Next' },
  { title: 'Cost Details', action: 'Post a Job!' },
];

export function PostJobScreen({ navigation }: ScreenProps<'PostJob'>) {
  const form = useForm({
    resolver: yupResolver(postJobSchema),
    defaultValues: postJobSchema.getDefault(),
    mode: 'onTouched',
  });
  const [step, setStep] = useState(0);
  const [posted, setPosted] = useState(false);
  const toast = useToast();
  const { title, action } = STEPS[step];
  const first = step === 0;
  const last = step === STEPS.length - 1;

  const openComingSoon = (name: string) =>
    navigation.navigate('ComingSoon', { title: name });

  // Makes the shift list from the scheduling answers, without silently
  // replacing shifts the user has changed by hand.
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

  // Writes a description if there is none, and refreshes one the user
  // has not changed, so it matches the latest answers.
  const fillDescription = () => {
    const values = form.getValues();
    const { jobDescription, generatedDescription, descriptionKind } = values;
    if (!jobDescription || jobDescription === generatedDescription) {
      const text = writeDescription(values, descriptionKind);
      form.setValue('jobDescription', text);
      form.setValue('generatedDescription', text);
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
    // The create job API will be called here.
    setPosted(true);
  };

  const next = async () => {
    if (last) {
      await post();
      return;
    }
    if (!(await form.trigger(STEP_FIELDS[step], { shouldFocus: true }))) {
      return;
    }
    if (step === 1) {
      createShifts();
      return;
    }
    if (step === 3) {
      fillDescription();
    }
    setStep(step + 1);
  };

  const postAnother = () => {
    form.reset(postJobSchema.getDefault());
    setStep(0);
    setPosted(false);
  };

  // Android back and the iOS swipe should go to the previous step, not close the form.
  useEffect(() => {
    const canClose = first || posted;
    navigation.setOptions({ gestureEnabled: canClose });
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canClose || !navigation.isFocused()) {
        return false;
      }
      setStep(step - 1);
      return true;
    });
    return () => subscription.remove();
  }, [navigation, step, first, posted]);

  if (posted) {
    return (
      <JobPosted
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
          <AppHeader title="New Locum Job Posting" onClose={navigation.goBack} />
          <StepProgress label={title} step={step + 1} total={STEPS.length} />
        </>
      }
      footer={
        <>
          <View style={styles.cancel}>
            <Button
              variant="secondary"
              label={first ? 'Cancel' : 'Back'}
              onPress={first ? navigation.goBack : () => setStep(step - 1)}
            />
          </View>
          <View style={styles.next}>
            <Button label={action} onPress={next} />
          </View>
        </>
      }
    >
      {first && (
        <>
          <Pressable
            accessibilityRole="button"
            onPress={() => openComingSoon('Previously Posted Jobs')}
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
        </>
      )}
      {step === 1 && <ShiftSchedulingStep form={form} />}
      {step === 2 && <ShiftManagementStep form={form} />}
      {step === 3 && <PocStep form={form} />}
      {step === 4 && <DescriptionStep form={form} />}
      {step === 5 && <CostStep form={form} />}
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
