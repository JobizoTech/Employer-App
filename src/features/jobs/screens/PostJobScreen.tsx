import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { BackHandler, Pressable, StyleSheet, View } from 'react-native';
import type { ScreenProps } from '@/navigation/types';
import {
  AppHeader,
  AppText,
  Button,
  Icon,
  Screen,
  StepProgress,
} from '@/shared/components';
import { colors, radius, spacing } from '@/theme';
import { ProfessionalDetailsStep } from '../components/ProfessionalDetailsStep';
import { ShiftSchedulingStep } from '../components/ShiftSchedulingStep';
import { postJobSchema, STEP_FIELDS } from '../validation/schemas';

const TOTAL_STEPS = 6;

// Steps 3 to 6 are not built yet. "action" is the main button of each built step.
const STEPS = [
  { title: 'Professional Details', action: 'Next' },
  { title: 'Shift Scheduling', action: 'Generate Shifts' },
];

export function PostJobScreen({ navigation }: ScreenProps<'PostJob'>) {
  const form = useForm({
    resolver: yupResolver(postJobSchema),
    defaultValues: postJobSchema.getDefault(),
    mode: 'onTouched',
  });
  const [step, setStep] = useState(0);
  const { title, action } = STEPS[step];
  const first = step === 0;

  const openComingSoon = (name: string) =>
    navigation.navigate('ComingSoon', { title: name });

  const next = async () => {
    if (!(await form.trigger(STEP_FIELDS[step], { shouldFocus: true }))) {
      return;
    }
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      openComingSoon('Shift Management');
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
      ) : (
        <ShiftSchedulingStep form={form} />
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
