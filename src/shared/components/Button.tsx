import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { colors, radius, sizes } from '@/theme';
import { AppText } from './AppText';

type Variant = 'primary' | 'navy' | 'secondary' | 'danger';

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading,
  disabled,
}: Props) {
  const textColor =
    variant === 'secondary'
      ? colors.ink
      : variant === 'danger'
      ? colors.crit
      : colors.onDark;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <AppText size={15} weight="semibold" color={textColor}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: sizes.control,
    borderRadius: radius.button,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: colors.accent,
    experimental_backgroundImage: `linear-gradient(135deg, ${colors.accent}, ${colors.accentBright})`,
  },
  navy: { backgroundColor: colors.navy },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  danger: { backgroundColor: colors.critBg },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.4 },
});
