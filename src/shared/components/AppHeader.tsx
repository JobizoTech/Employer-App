import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, sizes } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

type Props = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  onClose?: () => void;
  /** Shown at the sides of the title, in place of back or close. */
  left?: ReactNode;
  right?: ReactNode;
};

export function AppHeader({ title, subtitle, onBack, onClose, left, right }: Props) {
  const { top } = useSafeAreaInsets();
  const onLeave = onClose ?? onBack;

  return (
    <View style={[styles.header, { paddingTop: top + 8 }]}>
      <View style={styles.side}>
        {left}
        {onLeave && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={onClose ? 'Close' : 'Back'}
            onPress={onLeave}
            style={styles.back}
          >
            <Icon name={onClose ? 'close' : 'back'} color={colors.onDark} />
          </Pressable>
        )}
      </View>
      <View style={styles.titles}>
        <AppText
          accessibilityRole="header"
          size={18}
          weight="bold"
          color={colors.onDark}
          center
        >
          {title}
        </AppText>
        {subtitle && (
          <AppText size={12} weight="medium" color={colors.onDarkMuted} center>
            {subtitle}
          </AppText>
        )}
      </View>
      <View style={styles.side}>{right}</View>
    </View>
  );
}

type ButtonProps = { onPress: () => void };

/** The round profile button at the left of a tab's header. */
export function ProfileButton({ onPress }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Profile"
      onPress={onPress}
      style={styles.avatar}
    >
      <Icon name="profile" size={22} color={colors.navy} />
    </Pressable>
  );
}

export function BellButton({ onPress }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Notifications"
      onPress={onPress}
      style={styles.back}
    >
      <Icon name="bell" color={colors.onDark} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: sizes.touch,
    height: sizes.touch,
    borderRadius: sizes.touch / 2,
    borderWidth: 2,
    borderColor: colors.good,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingBottom: 16,
    backgroundColor: colors.blue,
    borderBottomLeftRadius: radius.header,
    borderBottomRightRadius: radius.header,
  },
  side: { width: sizes.touch },
  back: {
    width: sizes.touch,
    height: sizes.touch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titles: { flex: 1, minHeight: sizes.touch, justifyContent: 'center' },
});
