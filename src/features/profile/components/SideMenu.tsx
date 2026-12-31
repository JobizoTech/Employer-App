import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useProfileQuery } from '@/redux/apiSlices/profileApi';
import { AppText, Dialog, Icon } from '@/shared/components';
import type { IconName } from '@/shared/components/Icon';
import { colors, radius, spacing } from '@/theme';
import { Avatar } from './Avatar';

type Item = { icon: IconName; label: string; text?: string };

const GROUPS: Item[][] = [
  [
    { icon: 'users', label: 'Users' },
    { icon: 'user', label: 'Profile Settings' },
    { icon: 'gear', label: 'Settings', text: 'Privacy and security, notifications' },
  ],
  [
    { icon: 'help', label: 'FAQs', text: 'Quick answers' },
    { icon: 'map', label: 'App Tour', text: 'See what the app can do' },
    { icon: 'message', label: 'Write To Us', text: 'Raise Query to Admin' },
  ],
  [
    { icon: 'gift', label: 'Refer a hospital', text: 'Invite a hospital to Jobizo' },
    { icon: 'star', label: 'Rate the app', text: 'Tell us how we are doing' },
  ],
];

type Props = {
  onClose: () => void;
  onProfile: () => void;
  /** For rows whose screen is not built yet. */
  onSoon: (title: string) => void;
  onLogout: () => void;
};

export function SideMenu({ onClose, onProfile, onSoon, onLogout }: Props) {
  const { top, bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const panel = Math.min(width * 0.84, 320);
  const { data } = useProfileQuery();
  const [confirming, setConfirming] = useState(false);

  // 0 is off the screen, 1 is open.
  const shown = useRef(new Animated.Value(0)).current;
  const slide = (to: number, done?: () => void) =>
    Animated.timing(shown, {
      toValue: to,
      duration: 220,
      useNativeDriver: true,
    }).start(done);
  const close = () => slide(0, onClose);

  useEffect(() => {
    slide(1);
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => back.remove();
    // Only when the menu opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const about = [data?.role, data?.company].filter(Boolean).join(' · ');

  return (
    <View accessibilityViewIsModal style={StyleSheet.absoluteFill}>
      <Animated.View style={[styles.backdrop, { opacity: shown }]}>
        <Pressable accessibilityLabel="Close menu" onPress={close} style={styles.fill} />
      </Animated.View>

      <Animated.View
        style={[
          styles.panel,
          {
            width: panel,
            transform: [
              {
                translateX: shown.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-panel, 0],
                }),
              },
            ],
          },
        ]}
      >
        {/* Behind the light status bar text. */}
        <View style={[styles.statusBar, { height: top }]} />
        <ScrollView contentContainerStyle={styles.content}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close menu"
            onPress={close}
            style={styles.close}
          >
            <Icon name="close" />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Your profile"
            onPress={onProfile}
            style={styles.card}
          >
            <Avatar
              name={data?.name}
              photo={data?.photo}
              size={48}
              background="rgba(255,255,255,0.18)"
            />
            <View style={styles.fill}>
              <AppText size={16} weight="bold" color={colors.onDark}>
                {data?.name || 'Your profile'}
              </AppText>
              {!!about && (
                <AppText size={12} color={colors.onDarkMuted}>
                  {about}
                </AppText>
              )}
            </View>
            <Icon name="chevronRight" size={20} color={colors.onDark} />
          </Pressable>

          {GROUPS.map(group => (
            <View key={group[0].label} style={styles.group}>
              {group.map(({ icon, label, text }, index) => (
                <Pressable
                  key={label}
                  accessibilityRole="button"
                  onPress={() =>
                    label === 'Profile Settings' ? onProfile() : onSoon(label)
                  }
                  style={[styles.row, index > 0 && styles.divided]}
                >
                  <View style={styles.icon}>
                    <Icon name={icon} size={20} color={colors.blue} />
                  </View>
                  <View style={styles.fill}>
                    <AppText size={14} weight="semibold">
                      {label}
                    </AppText>
                    {text && (
                      <AppText size={12} color={colors.muted}>
                        {text}
                      </AppText>
                    )}
                  </View>
                  <Icon name="chevronRight" size={18} color={colors.muted} />
                </Pressable>
              ))}
            </View>
          ))}
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: bottom + 12 }]}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setConfirming(true)}
            style={styles.logout}
          >
            <Icon name="exit" size={20} color={colors.crit} />
            <AppText size={15} weight="semibold" color={colors.crit}>
              Log out
            </AppText>
          </Pressable>
        </View>
      </Animated.View>

      <Dialog
        visible={confirming}
        title="Log out?"
        text="You will need to sign in again to use the app."
        onDismiss={() => setConfirming(false)}
        actions={[
          { label: 'Log out', variant: 'danger', onPress: onLogout },
          {
            label: 'Cancel',
            variant: 'secondary',
            onPress: () => setConfirming(false),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: colors.backdrop },
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.surface,
    boxShadow: '12px 0 40px rgba(7,12,24,0.35)',
  },
  statusBar: { backgroundColor: colors.navy },
  content: { gap: 12, padding: spacing.xl, paddingTop: spacing.sm },
  close: {
    alignSelf: 'flex-end',
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: colors.navy,
    experimental_backgroundImage: `linear-gradient(150deg, ${colors.navy}, ${colors.blue} 70%)`,
  },
  group: {
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.card,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    paddingVertical: 10,
  },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blueTint,
  },
  footer: { paddingTop: 8, paddingHorizontal: spacing.xl },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    borderRadius: radius.button,
    backgroundColor: colors.critBg,
  },
});
