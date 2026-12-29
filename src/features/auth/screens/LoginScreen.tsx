import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import type { ScreenProps } from '@/navigation/types';
import {
  AppHeader,
  Button,
  ErrorBanner,
  Screen,
  SegmentedControl,
  TextLink,
} from '@/shared/components';
import { RHFTextField } from '@/shared/form/RHFTextField';
import {
  useLoginWithPasswordMutation,
  useSendLoginOtpMutation,
} from '@/redux/apiSlices/authApi';
import { AuthError, showLoginError } from '../api/errors';
import { useSignIn } from '../hooks/useSignIn';
import { SwitchPrompt } from '../components/SwitchPrompt';
import { otpLoginSchema, passwordLoginSchema } from '../validation/schemas';

type Mode = 'password' | 'otp';

const MODES = [
  { value: 'password', label: 'Login with password' },
  { value: 'otp', label: 'Login with OTP' },
] as const;

export function LoginScreen({ navigation }: ScreenProps<'Login'>) {
  const [mode, setMode] = useState<Mode>('password');

  return (
    <Screen header={<AppHeader title="Get Started" onBack={navigation.goBack} />}>
      <SegmentedControl options={MODES} value={mode} onChange={setMode} />
      {mode === 'password' ? (
        <PasswordLoginForm navigation={navigation} />
      ) : (
        <OtpRequestForm navigation={navigation} />
      )}
      <SwitchPrompt
        question="New to Jobizo?"
        action="Register as Employer"
        onPress={() => navigation.navigate('Register')}
        onHelp={() => navigation.navigate('ComingSoon', { title: 'Help' })}
      />
    </Screen>
  );
}

type FormProps = Pick<ScreenProps<'Login'>, 'navigation'>;

function PasswordLoginForm({ navigation }: FormProps) {
  const signIn = useSignIn();
  const [loginWithPassword] = useLoginWithPasswordMutation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const { control, handleSubmit, formState } = useForm({
    resolver: yupResolver(passwordLoginSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onTouched',
  });

  const submit = handleSubmit(async ({ email, password }) => {
    setServerError('');
    try {
      const result = await loginWithPassword({ emailOrPhone: email, password }).unwrap();
      if (result.isAdmin) {
        throw new AuthError('Admin accounts can only log in on the website.');
      }
      // First login: no access token until the user sets their own password.
      if (result.verifyToken && !result.accessToken) {
        navigation.navigate('SetPassword', {
          token: result.verifyToken,
          name: result.name ?? '',
        });
        return;
      }
      await signIn(result, email);
    } catch (error) {
      showLoginError(error, setServerError);
    }
  });

  return (
    <>
      <RHFTextField
        control={control}
        name="email"
        label="Email address"
        required
        placeholder="name@hospital.example"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        maxLength={100}
      />
      <RHFTextField
        control={control}
        name="password"
        label="Password"
        required
        secureTextEntry={!showPassword}
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        maxLength={64}
        onSubmitEditing={() => submit()}
        right={
          <TextLink
            label={showPassword ? 'Hide' : 'Show'}
            onPress={() => setShowPassword(!showPassword)}
          />
        }
      />
      <TextLink
        label="Forgot Password?"
        style={styles.forgot}
        onPress={() => navigation.navigate('ComingSoon', { title: 'Forgot password' })}
      />
      <Button label="Continue" onPress={submit} loading={formState.isSubmitting} />
      <ErrorBanner message={serverError} />
    </>
  );
}

function OtpRequestForm({ navigation }: FormProps) {
  const [sendLoginOtp] = useSendLoginOtpMutation();
  const [serverError, setServerError] = useState('');
  const { control, handleSubmit, formState } = useForm({
    resolver: yupResolver(otpLoginSchema),
    defaultValues: { identifier: '' },
    mode: 'onTouched',
  });

  const submit = handleSubmit(async ({ identifier }) => {
    setServerError('');
    try {
      const token = await sendLoginOtp({ emailOrPhone: identifier }).unwrap();
      navigation.navigate('OtpLogin', { identifier, token });
    } catch (error) {
      showLoginError(error, setServerError);
    }
  });

  return (
    <>
      <RHFTextField
        control={control}
        name="identifier"
        label="Email or Phone"
        required
        placeholder="Email or Phone"
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={100}
        onSubmitEditing={() => submit()}
      />
      <Button label="Continue" onPress={submit} loading={formState.isSubmitting} />
      <ErrorBanner message={serverError} />
    </>
  );
}

const styles = StyleSheet.create({
  forgot: { alignSelf: 'flex-end', marginVertical: -4 },
});
