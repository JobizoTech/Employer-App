import { useEffect } from 'react';
import { useController, useWatch, type UseFormReturn } from 'react-hook-form';
import { errorMessage } from '@/features/auth/api/errors';
import { useBranchesQuery, useDepartmentsQuery } from '@/redux/apiSlices/jobApi';
import { ErrorBanner, TextLink } from '@/shared/components';
import { RHFSelect } from '@/shared/form/RHFSelect';
import {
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
  const branches = useBranchesQuery();
  // currentData: never show the previous branch's departments.
  const departments = useDepartmentsQuery(branch, { skip: !branch });
  const departmentList = departments.currentData;

  const chooseDepartment = (id: string) => {
    const name = departmentList?.find(item => item.value === id)?.label ?? '';
    setValue('departmentName', name);
  };

  // A branch with a single department has nothing to choose.
  useEffect(() => {
    if (departmentList?.length === 1 && !getValues('department')) {
      setValue('department', departmentList[0].value, { shouldValidate: true });
      setValue('departmentName', departmentList[0].label);
    }
  }, [departmentList, getValues, setValue]);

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
        placeholder={branches.isFetching ? 'Loading branches...' : 'Select branch'}
        options={branches.data ?? []}
        onValueChange={id => {
          const name = branches.data?.find(item => item.value === id)?.label;
          setValue('branchName', name ?? '');
          setValue('department', '');
          setValue('departmentName', '');
        }}
        emptyText="No branches found."
        searchable
        required
      />
      <LoadError query={branches} />
      <RHFSelect
        control={control}
        name="department"
        label="Department"
        placeholder={
          departments.isFetching ? 'Loading departments...' : 'Select department'
        }
        options={departmentList ?? []}
        onValueChange={chooseDepartment}
        emptyText="No departments found."
        disabled={!branch}
        disabledHint="Select a branch first"
        searchable
        required
      />
      <LoadError query={departments} />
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

type ListQuery = { isError: boolean; error?: unknown; refetch: () => void };

/** Why a list did not load, with a way to try again. */
function LoadError({ query }: { query: ListQuery }) {
  if (!query.isError) {
    return null;
  }
  return (
    <>
      <ErrorBanner message={errorMessage(query.error)} />
      <TextLink label="Try again" onPress={query.refetch} />
    </>
  );
}
