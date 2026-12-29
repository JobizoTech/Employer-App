import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { branchLabel, type PostedJob } from '@/redux/apiSlices/jobApi';
import { AppText, Button } from '@/shared/components';
import { colors, radius, sizes, spacing } from '@/theme';

type Props = {
  job: PostedJob;
  copying: boolean;
  onBack: () => void;
  onRepost: () => void;
};

/** One labelled value. "wide" takes the whole row. */
type Cell = [label: string, value: string | null | undefined, wide?: boolean];

function Section({ title, cells }: { title: string; cells: Cell[] }) {
  return (
    <>
      <AppText size={13} weight="bold" color={colors.blue}>
        {title}
      </AppText>
      <View style={styles.panel}>
        {cells.map(([label, value, wide]) => (
          <View key={label} style={wide ? styles.wide : styles.half}>
            <AppText size={11} color={colors.muted}>
              {label}
            </AppText>
            <AppText size={13} weight="bold">
              {value || '—'}
            </AppText>
          </View>
        ))}
      </View>
    </>
  );
}

/** Lines ending in ":" are headings and lines starting with "-" are bullets. */
function Description({ text }: { text: string }) {
  const lines = text
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);

  return (
    <View style={styles.description}>
      {lines.map((line, index) => {
        const bullet = /^[-*•]\s*(.*)/.exec(line);
        const heading = !bullet && line.endsWith(':');
        return (
          <View key={index} style={styles.line}>
            {bullet && <AppText size={13}>•</AppText>}
            <AppText size={13} weight={heading ? 'bold' : 'regular'} style={styles.text}>
              {bullet ? bullet[1] : heading ? line.slice(0, -1) : line}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

/** Everything about one earlier job, inside the "Previously Posted Jobs" sheet. */
export function PostedJobDetails({ job, copying, onBack, onRepost }: Props) {
  const branch = branchLabel(job.branch);
  const profession = job.candidateType?.name;
  const highlights = [
    [`₹${(job.maxRate ?? 0).toLocaleString('en-IN')}`, 'per hour'],
    [job.shiftHours ? `${job.shiftHours} hours` : '—', 'Duration'],
    [job.campDuty ? 'Yes' : 'No', 'Camp Duty'],
  ];

  return (
    <>
      <View style={styles.header}>
        <View style={styles.text}>
          <AppText size={18} weight="bold">
            Job Details{profession ? ` - ${profession}` : ''}
          </AppText>
          <AppText size={12} color={colors.muted}>
            {branch}
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to the list"
          onPress={onBack}
          style={styles.close}
        >
          <AppText size={26} color={colors.muted}>
            ×
          </AppText>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.highlights}>
          {highlights.map(([value, label]) => (
            <View key={label} style={styles.highlight}>
              <AppText size={15} weight="bold">
                {value}
              </AppText>
              <AppText size={11} color={colors.muted}>
                {label}
              </AppText>
            </View>
          ))}
        </View>
        <Section
          title="Professional Details"
          cells={[
            ['Specialization', job.specialization?.name, true],
            ['Department', job.department?.departmentType?.name, true],
            ['Profession', profession],
            ['Qualification', job.qualification?.name],
            ['Experience', job.numExperience?.name],
            ['Branch', branch, true],
          ]}
        />
        <Section
          title="Shift Details"
          cells={[['Shift In-Charge', job.contactDetail?.contactPerson, true]]}
        />
        <AppText size={13} weight="bold" color={colors.blue}>
          Job Description
        </AppText>
        <Description text={job.jobDescription || '—'} />
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.back}>
          <Button variant="secondary" label="Close" onPress={onBack} />
        </View>
        <View style={styles.repost}>
          <Button variant="navy" label="Repost" onPress={onRepost} disabled={copying} />
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  close: {
    minWidth: sizes.touch,
    minHeight: sizes.touch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { gap: 14 },
  highlights: { flexDirection: 'row', gap: spacing.sm },
  highlight: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: radius.button,
    backgroundColor: colors.blueTint,
  },
  panel: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radius.button,
    backgroundColor: colors.panel,
  },
  wide: { width: '100%' },
  half: { width: '50%' },
  description: { gap: spacing.sm },
  line: { flexDirection: 'row', gap: spacing.sm },
  text: { flex: 1 },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  back: { flex: 1 },
  repost: { flex: 2 },
});
