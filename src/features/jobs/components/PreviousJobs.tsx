import { useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Alert, FlatList, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/features/auth/api/errors';
import {
  branchLabel,
  toPoc,
  useLazyOrganizationUsersQuery,
  useLazySkillsQuery,
  usePostedJobsQuery,
  type PostedJob,
} from '@/redux/apiSlices/jobApi';
import {
  AppText,
  BottomSheet,
  Button,
  ErrorBanner,
  TextLink,
  useToast,
} from '@/shared/components';
import { colors, radius, spacing } from '@/theme';
import { formatDate, fromMinutes } from '@/utils/date';
import { postJobSchema, type PostJobValues } from '../validation/schemas';
import { PostedJobDetails } from './PostedJobDetails';

type Props = { form: UseFormReturn<PostJobValues>; onClose: () => void };

export const rateText = (job: PostedJob) =>
  `₹${(job.maxRate ?? 0).toLocaleString('en-IN')}/hr`;

export const professionals = (count: number) =>
  `${count} professional${count === 1 ? '' : 's'}`;

/** The day the job was posted, in India time. */
const postedOn = (job: PostedJob) =>
  job.createdAt ? formatDate(fromMinutes(Number(job.createdAt) / 60000 + 330).date) : '-';

/** The form filled from an old job. Dates and shifts are chosen again. */
function formValues(job: PostedJob): PostJobValues {
  const { department, candidateType: profession } = job;
  const facilities = [
    job.isFood && 'food',
    job.isTransport && 'transport',
    job.isAccommodation && 'accom',
  ].filter((item): item is string => !!item);
  // The website saved the word "undefined" when nothing was typed.
  const other = job.others && job.others !== 'undefined' ? job.others : '';

  return {
    ...postJobSchema.getDefault(),
    branch: job.branch?.id ?? '',
    branchName: job.branch ? branchLabel(job.branch) : '',
    department: department?.id ?? '',
    departmentName: department?.departmentType?.name ?? '',
    profession: profession?.id ?? '',
    professionName: profession?.name ?? '',
    qualification: job.qualification?.id ?? '',
    qualificationName: job.qualification?.name ?? '',
    specialization: job.specialization?.id ?? '',
    specializationName: job.specialization?.name ?? '',
    experience: job.numExperience?.id ?? '',
    experienceName: job.numExperience?.name ?? '',
    shiftType: job.timingsType === 'CONSEQUTIVE' ? 'one' : 'multiple',
    professionals: String(job.numberOfJobs ?? 1),
    rate: String(job.maxRate ?? ''),
    hours: String(job.shiftHours ?? ''),
    campDuty: !!job.campDuty,
    jobDescription: job.jobDescription ?? '',
    facilities: other ? [...facilities, 'other'] : facilities,
    otherFacility: other,
  };
}

/** A sheet listing earlier jobs. "Repost" only fills the form. */
export function PreviousJobs({ form, onClose }: Props) {
  const jobs = usePostedJobsQuery(undefined, { refetchOnMountOrArgChange: true });
  const [loadUsers] = useLazyOrganizationUsersQuery();
  const [loadSkills] = useLazySkillsQuery();
  const [viewing, setViewing] = useState<PostedJob>();
  const [copying, setCopying] = useState(false);
  const toast = useToast();

  const fill = async (job: PostedJob) => {
    setCopying(true);
    const values = formValues(job);
    const departmentType = job.department?.departmentType?.id;

    let skills = (job.additionalSkill ?? []).flatMap(skill =>
      skill ? [{ value: skill.id, label: skill.name }] : [],
    );
    if (departmentType && values.profession) {
      // Skills that no longer exist are left out. If the check fails, keep all.
      const current = await loadSkills({
        departmentType,
        professionalType: values.profession,
      })
        .unwrap()
        .catch(() => undefined);
      if (current) {
        skills = skills.filter(skill => current.some(item => item.value === skill.value));
      }
      values.skills = skills;
      // Stops the skills field from selecting every skill again.
      values.skillsFor = `${departmentType}:${values.profession}`;
    }

    const { contactPerson, email, phone } = job.contactDetail ?? {};
    const added = form.getValues('addedPocs');
    values.addedPocs = added;
    if (email) {
      const users = await loadUsers()
        .unwrap()
        .catch(() => []);
      const known = [...users, ...added].find(
        person => person.email.toLowerCase() === email.toLowerCase(),
      );
      const person = known ?? toPoc(contactPerson || email, email, phone ?? '');
      values.poc = person.value;
      values.pocDetails = person;
      if (!known) {
        values.addedPocs = [...added, person];
      }
    }

    // The limit on AI descriptions is for the whole posting.
    values.aiUses = form.getValues('aiUses');
    form.reset(values);
    toast('Job details copied. Check them, then pick the dates.');
    onClose();
  };

  const repost = (job: PostedJob) => {
    if (!form.getValues('branch')) {
      fill(job);
      return;
    }
    Alert.alert('Replace your entries?', 'This job replaces what you have filled in.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Replace', onPress: () => fill(job) },
    ]);
  };

  const heading = (job: PostedJob) => (
    <View>
      <AppText size={15} weight="bold">
        {job.specialization?.name ?? 'Job'}
      </AppText>
      <AppText size={12} color={colors.muted}>
        {branchLabel(job.branch)}
      </AppText>
    </View>
  );

  return (
    // The details view has its own heading.
    <BottomSheet
      title={viewing ? undefined : 'Previously Posted Jobs'}
      visible
      onClose={onClose}
    >
      {viewing ? (
        <PostedJobDetails
          job={viewing}
          copying={copying}
          onBack={() => setViewing(undefined)}
          onRepost={() => repost(viewing)}
        />
      ) : (
        <>
          {jobs.isError && (
            <>
              <ErrorBanner message={errorMessage(jobs.error)} />
              <TextLink label="Try again" onPress={jobs.refetch} />
            </>
          )}
          <FlatList
            data={jobs.data}
            keyExtractor={job => job.id}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              jobs.isError ? undefined : (
                <AppText color={colors.muted}>
                  {jobs.isFetching ? 'Loading...' : 'No job history available'}
                </AppText>
              )
            }
            renderItem={({ item }) => (
              <View style={styles.card}>
                {heading(item)}
                <View style={styles.chips}>
                  {[
                    item.department?.departmentType?.name,
                    item.candidateType?.name,
                    professionals(item.numberOfJobs ?? 1),
                  ].map(
                    text =>
                      !!text && (
                        <View key={text} style={styles.chip}>
                          <AppText size={11}>{text}</AppText>
                        </View>
                      ),
                  )}
                </View>
                <View style={styles.row}>
                  <AppText size={18} weight="bold">
                    {rateText(item)}
                  </AppText>
                  <AppText size={12} color={colors.muted}>
                    Last posted: {postedOn(item)}
                  </AppText>
                </View>
                <View style={styles.actions}>
                  <View style={styles.secondary}>
                    <Button
                      variant="secondary"
                      label="View"
                      onPress={() => setViewing(item)}
                    />
                  </View>
                  <View style={styles.primary}>
                    <Button
                      variant="navy"
                      label="Repost"
                      onPress={() => repost(item)}
                      disabled={copying}
                    />
                  </View>
                </View>
              </View>
            )}
          />
          <Button variant="secondary" label="Close" onPress={onClose} />
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  card: {
    gap: spacing.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.button,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.soft,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  actions: { flexDirection: 'row', gap: spacing.sm },
  secondary: { flex: 1 },
  primary: { flex: 1.4 },
});
