import { StyleSheet, View } from 'react-native';
import { AppHeader, AppText, Button, Icon, Screen } from '@/shared/components';
import { colors, spacing } from '@/theme';

type Props = {
  onViewJob: () => void;
  onPostAnother: () => void;
  onClose: () => void;
};

export function JobPosted({ onViewJob, onPostAnother, onClose }: Props) {
  return (
    <Screen muted header={<AppHeader title="Job posted" onClose={onClose} />}>
      <View style={styles.body}>
        <View style={styles.tick}>
          <Icon name="check" size={34} color={colors.good} strokeWidth={2.5} />
        </View>
        <AppText size={20} weight="bold" center>
          Job posted
        </AppText>
        <AppText color={colors.muted} center>
          Demo only: the job is not sent to the server yet.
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
