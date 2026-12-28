import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { colors, sizes } from '@/theme';
import { AppText } from './AppText';

type Props = {
  label: string;
  onPress: () => void;
  size?: number;
  color?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function TextLink({
  label,
  onPress,
  size = 13,
  color = colors.blue,
  disabled,
  style,
}: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      hitSlop={8}
      onPress={onPress}
      style={[styles.link, style]}
    >
      <AppText size={size} weight="semibold" color={color}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: sizes.touch, justifyContent: 'center' },
});
