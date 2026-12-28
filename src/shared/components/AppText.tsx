import { StyleSheet, Text, type TextProps } from 'react-native';
import { colors, fonts, type FontWeight } from '@/theme';

export type AppTextProps = TextProps & {
  size?: number;
  weight?: FontWeight;
  color?: string;
  center?: boolean;
};

export function AppText({
  size = 14,
  weight = 'regular',
  color = colors.ink,
  center,
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      {...rest}
      style={[
        { fontFamily: fonts[weight], fontSize: size, color },
        center && styles.center,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
});
