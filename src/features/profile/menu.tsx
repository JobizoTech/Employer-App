import { createContext, useContext } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useProfileQuery } from '@/redux/apiSlices/profileApi';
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

const styles = StyleSheet.create({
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
