import type { ComponentProps, ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { colors, fonts, radius, sizes } from '@/theme';

export type TextFieldProps = TextInputProps & {
  invalid?: boolean;
  active?: boolean;
  right?: ReactNode;
  ref?: ComponentProps<typeof TextInput>['ref'];
};

export function TextField({
  invalid,
  active,
  right,
  style,
  ref,
  ...rest
}: TextFieldProps) {
  return (
    <View style={[styles.box, active && styles.active, invalid && styles.invalid]}>
      <TextInput
        ref={ref}
        placeholderTextColor={colors.muted}
        {...rest}
        style={[styles.input, style]}
      />
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.control,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.input,
    backgroundColor: colors.surface,
  },
  active: { borderColor: colors.navy },
  invalid: { borderColor: colors.crit },
  input: {
    flex: 1,
    paddingVertical: 0,
    paddingHorizontal: 0,
    height: sizes.control - 2,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.ink,
  },
});
