import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { AppText } from '@/shared/components';
import { colors, radius, sizes } from '@/theme';
import { OTP_LENGTH } from '../constants';

type Props = {
  value: string;
  onChange: (code: string) => void;
  invalid?: boolean;
  disabled?: boolean;
};

export function OtpBoxes({ value, onChange, invalid, disabled }: Props) {
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  return (
    <Pressable onPress={() => input.current?.focus()} style={styles.row}>
      {Array.from({ length: OTP_LENGTH }, (_, index) => (
        <View
          key={index}
          style={[
            styles.box,
            focused && index === Math.min(value.length, OTP_LENGTH - 1) && styles.focused,
            invalid && styles.invalid,
          ]}
        >
          <AppText size={20} weight="bold">
            {value[index]}
          </AppText>
        </View>
      ))}
      <TextInput
        ref={input}
        accessibilityLabel="Verification code"
        value={value}
        onChangeText={text => onChange(text.replace(/\D/g, '').slice(0, OTP_LENGTH))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={!disabled}
        autoFocus
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        caretHidden
        style={styles.hidden}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  box: {
    flex: 1,
    height: sizes.control,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  focused: { borderColor: colors.blue, borderWidth: 2 },
  invalid: { borderColor: colors.crit },
  hidden: { position: 'absolute', width: 1, height: 1, opacity: 0 },
});
