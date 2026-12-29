import { skipToken } from '@reduxjs/toolkit/query/react';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import {
  useBranchesQuery,
  useDepartmentsQuery,
  useExperiencesQuery,
  useProfessionsQuery,
  useQualificationsQuery,
  useSpecializationsQuery,
} from '@/redux/apiSlices/jobApi';
import type { PostJobValues } from '../validation/schemas';
import { LookupSelect } from './LookupSelect';
import { SkillsField } from './SkillsField';
import { StepCard } from './StepCard';

export function ProfessionalDetailsStep({
  form,
}: {
  form: UseFormReturn<PostJobValues>;
}) {
  const { control } = form;
  const [branch, department, profession, qualification, specialization] = useWatch({
    control,
    name: ['branch', 'department', 'profession', 'qualification', 'specialization'],
  });

  // skipToken holds a request back until everything it needs is chosen.
  const branches = useBranchesQuery();
  const departments = useDepartmentsQuery(branch ? { branch } : skipToken);
  const professions = useProfessionsQuery(
    department ? { branch, department } : skipToken,
  );
  const qualifications = useQualificationsQuery(
    profession ? { branch, department, profession } : skipToken,
  );
  const specializations = useSpecializationsQuery(
    qualification ? { branch, department, profession, qualification } : skipToken,
  );
  const experiences = useExperiencesQuery(
    specialization
      ? { branch, department, profession, qualification, specialization }
      : skipToken,
  );

  const departmentType = departments.currentData?.find(
    item => item.value === department,
  )?.typeId;

  return (
    <StepCard icon="file" title="Professional Details">
      <LookupSelect form={form} name="branch" label="Branch" list={branches} />
      <LookupSelect form={form} name="department" label="Department" list={departments} />
      <LookupSelect form={form} name="profession" label="Profession" list={professions} />
      <LookupSelect
        form={form}
        name="qualification"
        label="Qualification"
        list={qualifications}
      />
      <LookupSelect
        form={form}
        name="specialization"
        label="Specialization"
        list={specializations}
      />
      <LookupSelect form={form} name="experience" label="Experience" list={experiences} />
      <SkillsField form={form} departmentType={departmentType} profession={profession} />
    </StepCard>
  );
}
