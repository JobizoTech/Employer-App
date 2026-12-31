import { useIsFocused, useNavigation } from '@react-navigation/native';
import { createContext, useContext } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { ScreenProps } from '@/navigation/types';
import { useProfileQuery } from '@/redux/apiSlices/profileApi';
import { AppHeader, AppText, BellButton, Icon } from '@/shared/components';
import { colors, sizes } from '@/theme';
import { Avatar } from './components/Avatar';

/** Opens the side menu, which the tab screens share. */
export const MenuContext = createContext(() => {});

export const useOpenMenu = () => useContext(MenuContext);

/** The round button at the left of a tab's header. */
export function MenuButton() {
  const openMenu = useOpenMenu();
  const { data } = useProfileQuery();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open menu"
      onPress={openMenu}
      style={styles.button}
    >
      <Avatar
        name={data?.name}
        photo={data?.photo}
        size={sizes.touch - 4}
        color={colors.navy}
        background={colors.surface}
      />
    </Pressable>
  );
}

const greeting = (hour: number) => {
  if (hour < 12) {
    return 'Good Morning';
  }
  return hour < 17 ? 'Good Afternoon' : 'Good Evening';
};

export function HomeHeader() {
  const navigation = useNavigation<ScreenProps<'Main'>['navigation']>();
  const openMenu = useOpenMenu();
  const { data } = useProfileQuery();

  useIsFocused();

  return (
    <AppHeader
      left={<MenuButton />}
      right={
        <BellButton
          onPress={() => navigation.navigate('ComingSoon', { title: 'Notifications' })}
        />
      }
    >
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Opens the menu"
        onPress={openMenu}
        style={styles.who}
      >
        <AppText size={12} color={colors.onDarkMuted}>
          {greeting(new Date().getHours())}
        </AppText>
        {!!data?.name && (
          <AppText size={16} weight="bold" color={colors.onDark} numberOfLines={1}>
            {data.name}
          </AppText>
        )}
        {!!data?.company && (
          <View style={styles.hospital}>
            <Icon name="pin" size={13} color={colors.onDarkMuted} />
            <AppText
              size={12}
              color={colors.onDarkMuted}
              numberOfLines={1}
              style={styles.shrink}
            >
              {data.company}
            </AppText>
          </View>
        )}
      </Pressable>
    </AppHeader>
  );
}

const styles = StyleSheet.create({
  who: { paddingHorizontal: 12 },
  hospital: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  shrink: { flexShrink: 1 },
  button: {
    width: sizes.touch,
    height: sizes.touch,
    borderRadius: sizes.touch / 2,
    borderWidth: 2,
    borderColor: colors.good,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
