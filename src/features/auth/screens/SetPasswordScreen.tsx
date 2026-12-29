import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ScreenProps } from '@/navigation/types';
import {
  AppText,
  Button,
  ErrorBanner,
  FormField,
  Icon,
  Screen,
  TextField,
  useToast,
} from '@/shared/components';
import { colors, radius, sizes } from '@/theme';
import { useSetNewPasswordMutation } from '@/redux/apiSlices/authApi';
import { AuthError, errorMessage } from '../api/errors';

const logo = require('@/assets/images/jobizo-logo-white.png');

// Same rules as the website.
const rulesFor = (password: string, confirm: string) => [
  { label: '8 or more characters', met: password.length >= 8 },
  { label: 'One number', met: /[0-9]/.test(password) },
  {
    label: 'One uppercase and one lowercase letter',
    met: /[A-Z]/.test(password) && /[a-z]/.test(password),
  },
  {
    label: 'One special character (# ? ! @ $ % ^ & * -)',
    met: /[#?!@$%^&*-]/.test(password),
  },
  {
    label: 'Both passwords match',
    met: !!password && password === confirm,
  },
];

export function SetPasswordScreen({ navigation, route }: ScreenProps<'SetPassword'>) {
  const { token, name } = route.params;
  const { top } = useSafeAreaInsets();
  const toast = useToast();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [serverError, setServerError] = useState('');
  const [setNewPassword, { isLoading }] = useSetNewPasswordMutation();
  const [started, setStarted] = useState(false);
  const rules = rulesFor(password, confirm);
  const firstName = name.replace(/^(Mr|Mrs|Ms|Dr)\.?\s+/i, '').split(' ')[0];

  // The large welcome header gives way to the compact one once typing starts.
  const onType = (update: (value: string) => void) => (value: string) => {
    setStarted(true);
    update(value);
  };

  const greeting = firstName ? `Hello, ${firstName}` : 'Hello';

  const submit = async () => {
    setServerError('');
    try {
      if (!(await setNewPassword({ token, password }).unwrap())) {
        throw new AuthError('Could not change your password. Please try again.');
      }
      toast('Password changed. Log in with your new password.');
      navigation.goBack();
    } catch (error) {
      setServerError(errorMessage(error));
    }
  };

  return (
    <Screen
      header={
        <View style={[styles.header, { paddingTop: top + 16 }]}>
          {started ? (
            <View style={styles.greeting}>
              <AppText size={12} color={colors.onDarkMuted}>
                Welcome to Jobizo
              </AppText>
              <AppText
                accessibilityRole="header"
                size={20}
                weight="medium"
                color={colors.onDark}
              >
                {greeting}
              </AppText>
              <AppText size={12} color={colors.onDarkMuted}>
                One step before your dashboard
              </AppText>
            </View>
          ) : (
            <View style={styles.hero}>
              <Image source={logo} accessibilityLabel="Jobizo" style={styles.logo} />
              <View style={styles.lock}>
                <Icon name="lock" size={34} color={colors.onDark} />
              </View>
              <AppText
                accessibilityRole="header"
                size={28}
                weight="bold"
                color={colors.onDark}
                center
              >
                {greeting}
              </AppText>
              <AppText size={16} color={colors.onDarkMuted} center>
                One step before your dashboard
              </AppText>
            </View>
          )}
          <View style={styles.sheetTop} />
        </View>
      }
    >
      <AppText size={started ? 18 : 24} weight="medium" color={colors.navy}>
        Set new password
      </AppText>
      <PasswordInput
        label="New password"
        placeholder="Enter new password"
        value={password}
        onChange={onType(setPassword)}
      />
      <PasswordInput
        label="Confirm password"
        placeholder="Re-enter new password"
        value={confirm}
        onChange={onType(setConfirm)}
      />
      <View style={styles.rules}>
        {rules.map(rule => (
          <View key={rule.label} style={styles.rule}>
            <Icon
              name={rule.met ? 'circleCheck' : 'circle'}
              size={16}
              color={rule.met ? colors.good : colors.muted}
            />
            <AppText size={13} color={rule.met ? colors.good : colors.muted}>
              {rule.label}
            </AppText>
          </View>
        ))}
      </View>
      <Button
        label="Submit"
        onPress={submit}
        loading={isLoading}
        disabled={!rules.every(rule => rule.met)}
      />
      <ErrorBanner message={serverError} />
    </Screen>
  );
}

type PasswordInputProps = {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
};

function PasswordInput({ label, placeholder, value, onChange }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <FormField label={label} required>
      <TextField
        accessibilityLabel={label}
        placeholder={placeholder}
        value={value}
        onChangeText={onChange}
        active={!!value}
        secureTextEntry={!visible}
        autoCapitalize="none"
        autoCorrect={false}
        textContentType="newPassword"
        maxLength={15}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Hide password' : 'Show password'}
            onPress={() => setVisible(!visible)}
            style={styles.eye}
          >
            <Icon
              name={value && !visible ? 'eyeOff' : 'eye'}
              size={20}
              color={colors.muted}
            />
          </Pressable>
        }
      />
    </FormField>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: colors.navy },
  greeting: { paddingHorizontal: 18, paddingBottom: 18, gap: 2 },
  hero: { alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingBottom: 22 },
  logo: { width: 150, height: 35 },
  lock: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  sheetTop: {
    height: radius.sheet,
    marginBottom: -1,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
  },
  rules: { gap: 6 },
  rule: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eye: {
    width: sizes.touch,
    height: sizes.touch,
    marginRight: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
