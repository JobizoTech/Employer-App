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
import { ProfessionalDetailsStep } from '../components/ProfessionalDetailsStep';
import { ShiftManagementStep } from '../components/ShiftManagementStep';
import { ShiftSchedulingStep } from '../components/ShiftSchedulingStep';
import { generateShifts, scheduleKey } from '../shifts';
import { postJobSchema, STEP_FIELDS } from '../validation/schemas';

const TOTAL_STEPS = 6;

// Steps 4 to 6 are not built yet. "action" is the main button of each built step.
const STEPS = [
  { title: 'Professional Details', action: 'Next' },
  { title: 'Shift Scheduling', action: 'Generate Shifts' },
  { title: 'Shift Management', action: 'Next' },
];

export function PostJobScreen({ navigation }: ScreenProps<'PostJob'>) {
  const form = useForm({
    resolver: yupResolver(postJobSchema),
    defaultValues: postJobSchema.getDefault(),
    mode: 'onTouched',
  });
  const [step, setStep] = useState(0);
  const toast = useToast();
  const { title, action } = STEPS[step];
  const first = step === 0;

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

  const next = async () => {
    if (!(await form.trigger(STEP_FIELDS[step], { shouldFocus: true }))) {
      return;
    }
    if (step === 0) {
      setStep(1);
    } else if (step === 1) {
      createShifts();
    } else {
      openComingSoon('POC & On-Site Facilities');
    }
  };

  // Android back and the iOS swipe should go to the previous step, not close the form.
  useEffect(() => {
    navigation.setOptions({ gestureEnabled: first });
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (first || !navigation.isFocused()) {
        return false;
      }
      setStep(step - 1);
      return true;
    });
    return () => subscription.remove();
  }, [navigation, step, first]);

  return (
    <Screen
      // A new key starts each step at the top.
      key={step}
      muted
      header={
        <>
          <AppHeader title="New Locum Job Posting" onClose={navigation.goBack} />
          <StepProgress label={title} step={step + 1} total={TOTAL_STEPS} />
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
      {first ? (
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
      ) : step === 1 ? (
        <ShiftSchedulingStep form={form} />
      ) : (
        <ShiftManagementStep form={form} />
      )}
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
