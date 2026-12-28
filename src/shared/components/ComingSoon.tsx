import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Icon } from './Icon';

type Props = {
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function ComingSoon({
  title = 'Coming soon',
  message = 'We are still building this feature. It will be available in an upcoming update.',
  actionLabel,
  onAction,
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.halo}>
        <Icon name="clock" size={34} color={colors.blue} strokeWidth={2.4} />
      </View>
      <View style={styles.text}>
        <AppText accessibilityRole="header" size={20} weight="bold" center>
          {title}
        </AppText>
        <AppText color={colors.muted} center style={styles.message}>
          {message}
        </AppText>
      </View>
      {actionLabel && onAction && (
        <Button variant="navy" label={actionLabel} onPress={onAction} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', gap: spacing.xl },
  halo: {
    alignSelf: 'center',
    width: 68,
    height: 68,
    borderRadius: 34,
    marginBottom: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E4ECFB',
    boxShadow: '0 0 0 10px rgba(2,82,166,0.12), 0 0 0 22px rgba(2,82,166,0.06)',
  },
  text: { gap: spacing.sm },
  message: { lineHeight: 21 },
});
