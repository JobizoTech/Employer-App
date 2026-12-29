import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';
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
import { postJobSchema } from '../validation/schemas';

// Only step 1 is built. The others arrive one at a time.
const TOTAL_STEPS = 6;

export function PostJobScreen({ navigation }: ScreenProps<'PostJob'>) {
  const form = useForm({
    resolver: yupResolver(postJobSchema),
    defaultValues: postJobSchema.getDefault(),
  });

  const openComingSoon = (title: string) => navigation.navigate('ComingSoon', { title });
  const next = form.handleSubmit(() => openComingSoon('Shift Scheduling'));

  return (
    <Screen
      muted
      header={
        <>
          <AppHeader title="New Locum Job Posting" onClose={navigation.goBack} />
          <StepProgress label="Professional Details" step={1} total={TOTAL_STEPS} />
        </>
      }
      footer={
        <>
          <View style={styles.cancel}>
            <Button variant="secondary" label="Cancel" onPress={navigation.goBack} />
          </View>
          <View style={styles.next}>
            <Button label="Next" onPress={next} />
          </View>
        </>
      }
    >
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
