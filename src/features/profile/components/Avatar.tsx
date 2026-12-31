import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { AppText, Icon } from '@/shared/components';
import { initials } from '@/utils/name';
import { colors } from '@/theme';

type Props = {
  name?: string;
  photo?: string | null;
  size: number;
  color?: string;
  background?: string;
};

/** The person's photo, else their initials. */
export function Avatar({
  name,
  photo,
  size,
  color = colors.onDark,
  background = colors.navy,
}: Props) {
  // A photo link that does not load falls back to the initials.
  const [failed, setFailed] = useState<string>();
  const circle = { width: size, height: size, borderRadius: size / 2 };

  if (photo && photo !== failed) {
    return (
      <Image source={{ uri: photo }} onError={() => setFailed(photo)} style={circle} />
    );
  }
  return (
    <View style={[styles.box, circle, { backgroundColor: background }]}>
      {name ? (
        <AppText size={size * 0.34} weight="bold" color={color}>
          {initials(name)}
        </AppText>
      ) : (
        <Icon name="profile" size={size * 0.55} color={color} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
});
