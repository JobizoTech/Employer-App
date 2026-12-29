import { useController, useWatch, type UseFormReturn } from 'react-hook-form';
import { RHFSelect } from '@/shared/form/RHFSelect';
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
import { StepCard } from './StepCard';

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
    <StepCard icon="file" title="Professional Details">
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
    </StepCard>
  );
}
