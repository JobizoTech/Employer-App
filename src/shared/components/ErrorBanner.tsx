import { StyleSheet, View } from 'react-native';
import { colors, radius } from '@/theme';
import { AppText } from './AppText';

export function ErrorBanner({ message }: { message?: string }) {
  if (!message) {
    return null;
  }
  return (
    <View accessibilityRole="alert" style={styles.banner}>
      <AppText size={13} weight="semibold" color={colors.crit}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radius.input,
    backgroundColor: colors.critBg,
  },
});
