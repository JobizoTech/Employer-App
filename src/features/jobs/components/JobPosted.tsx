import { StyleSheet, View } from 'react-native';
import { AppHeader, AppText, Button, Icon, Screen } from '@/shared/components';
import { colors, spacing } from '@/theme';

type Props = {
  /** The codes of the jobs the server created. */
  codes: string[];
  onViewJob: () => void;
  onPostAnother: () => void;
  onClose: () => void;
};

export function JobPosted({ codes, onViewJob, onPostAnother, onClose }: Props) {
  const title = codes.length > 1 ? `${codes.length} jobs posted` : 'Job posted';

  return (
    <Screen muted header={<AppHeader title={title} onClose={onClose} />}>
      <View style={styles.body}>
        <View style={styles.tick}>
          <Icon name="check" size={34} color={colors.good} strokeWidth={2.5} />
        </View>
        <AppText size={20} weight="bold" center>
          {title}
        </AppText>
        <AppText color={colors.muted} center>
          {codes.length > 1 ? 'Job codes' : 'Job code'}: {codes.join(', ')}
        </AppText>
        <View style={styles.buttons}>
          <Button variant="navy" label="View job" onPress={onViewJob} />
          <Button variant="secondary" label="Post another" onPress={onPostAnother} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { alignItems: 'center', gap: spacing.lg, paddingTop: 80 },
  tick: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.goodBg,
  },
  buttons: { alignSelf: 'stretch', gap: spacing.md, paddingTop: spacing.lg },
});
