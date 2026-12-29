import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Icon } from '@/shared/components';
import type { IconName } from '@/shared/components/Icon';
import { colors } from '@/theme';
import type { TabParamList } from './types';

const ICONS: Record<keyof TabParamList, IconName> = {
  Profile: 'profile',
  Jobs: 'jobs',
  Dashboard: 'home',
  PostJobTab: 'postJob',
  ShiftLogs: 'shiftLogs',
};

export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { bottom } = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { bottom: Math.max(bottom, 10) }]}>
      {state.routes.map((route, index) => {
        const { title = route.name, tabBarBadge } = descriptors[route.key].options;
        const active = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!active && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={title}
            accessibilityState={{ selected: active }}
            onPress={onPress}
            style={[styles.tab, active && styles.activeTab]}
          >
            <View>
              <Icon
                name={ICONS[route.name as keyof TabParamList]}
                size={28}
                color={active ? colors.accent : colors.ink}
              />
              {tabBarBadge !== undefined && (
                <View style={styles.badge}>
                  <AppText size={11} weight="bold" color={colors.onDark}>
                    {tabBarBadge}
                  </AppText>
                </View>
              )}
            </View>
            <AppText size={11} weight={active ? 'bold' : 'semibold'} numberOfLines={1}>
              {title}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 10,
    right: 10,
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: 'rgba(255,255,255,0.95)',
    boxShadow: '0 10px 30px rgba(4,30,70,0.18)',
  },
  tab: {
    flex: 1,
    minHeight: 58,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 22,
  },
  activeTab: {
    experimental_backgroundImage:
      'radial-gradient(closest-side, rgba(240,74,58,0.28), rgba(240,74,58,0.12) 60%, transparent)',
  },
  badge: {
    position: 'absolute',
    top: -6,
    left: 18,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
});
