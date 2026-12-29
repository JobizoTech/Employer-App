import { useController, useWatch, type UseFormReturn } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { AppText, Icon } from '@/shared/components';
import { RHFSelect } from '@/shared/form/RHFSelect';
import { colors, radius, spacing } from '@/theme';
import {
  BRANCHES,
  DEPARTMENTS,
  EXPERIENCE_RANGES,
  PROFESSIONS,
  QUALIFICATIONS,
  SKILLS_BY_SPECIALIZATION,
  SPECIALIZATIONS,
} from '../constants';
import type { PostJobValues } from '../validation/schemas';
import { SkillsField } from './SkillsField';

const toOptions = (values: readonly string[] = []) =>
  values.map(value => ({ value, label: value }));

export function ProfessionalDetailsStep({
  form,
}: {
  form: UseFormReturn<PostJobValues>;
}) {
  const { control, setValue, getValues } = form;
  const [branch, profession] = useWatch({ control, name: ['branch', 'profession'] });
  const { field: skills } = useController({ control, name: 'skills' });

  // Swaps the automatic skills and keeps the ones the user typed.
  const updateSkills = (specialization: string, previous: string) => {
    const automatic = SKILLS_BY_SPECIALIZATION[specialization] ?? [];
    const typed = getValues('skills').filter(
      skill => !SKILLS_BY_SPECIALIZATION[previous]?.includes(skill),
    );
    setValue('skills', [...new Set([...automatic, ...typed])]);
  };

  const resetProfessionFields = () => {
    updateSkills('', getValues('specialization'));
    setValue('qualification', '');
    setValue('specialization', '');
  };

  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <View style={styles.headingIcon}>
          <Icon name="file" size={20} color={colors.onDark} />
        </View>
        <AppText accessibilityRole="header" size={16} weight="bold">
          Professional Details
        </AppText>
      </View>

      <RHFSelect
        control={control}
        name="branch"
        label="Branch"
        placeholder="Select branch"
        options={toOptions(BRANCHES)}
        onValueChange={() => setValue('department', '')}
        searchable
        required
      />
      <RHFSelect
        control={control}
        name="department"
        label="Department"
        placeholder="Select department"
        options={toOptions(DEPARTMENTS)}
        disabled={!branch}
        disabledHint="Select a branch first"
        searchable
        required
      />
      <RHFSelect
        control={control}
        name="profession"
        label="Profession"
        placeholder="Select profession"
        options={toOptions(PROFESSIONS)}
        onValueChange={resetProfessionFields}
        searchable
        required
      />
      <RHFSelect
        control={control}
        name="qualification"
        label="Qualification"
        placeholder="Select qualification"
        options={toOptions(QUALIFICATIONS[profession])}
        disabled={!profession}
        disabledHint="Select a profession first"
        searchable
        required
      />
      <RHFSelect
        control={control}
        name="specialization"
        label="Specialization"
        placeholder="Select specialization"
        options={toOptions(SPECIALIZATIONS[profession])}
        onValueChange={updateSkills}
        disabled={!profession}
        disabledHint="Select a profession first"
        searchable
        required
      />
      <RHFSelect
        control={control}
        name="experience"
        label="Experience"
        placeholder="Select experience"
        options={toOptions(EXPERIENCE_RANGES)}
        searchable
        required
      />
      <SkillsField value={skills.value} onChange={skills.onChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    boxShadow: '0 8px 20px rgba(14,26,51,0.05)',
  },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  headingIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.input,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blue,
    experimental_backgroundImage: `linear-gradient(135deg, ${colors.blue} 45%, ${colors.accent})`,
  },
});
