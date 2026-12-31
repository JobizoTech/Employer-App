import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm, useWatch } from 'react-hook-form';
import type { ScreenProps } from '@/navigation/types';
import {
  AppHeader,
  AppText,
  Button,
  ErrorBanner,
  Screen,
  TextLink,
  useToast,
} from '@/shared/components';
import { RHFTextField } from '@/shared/form/RHFTextField';
import { colors, fonts } from '@/theme';
import {
  useSendLoginOtpMutation,
  useVerifyLoginOtpMutation,
} from '@/redux/apiSlices/authApi';
import { showLoginError } from '../api/errors';
import { OTP_LENGTH, OTP_RESEND_SECONDS } from '../constants';
import { secondsLeft, useNow } from '../hooks/useCountdown';
import { useSignIn } from '../hooks/useSignIn';
import { otpCodeSchema } from '../validation/schemas';

export function OtpLoginScreen({ navigation, route }: ScreenProps<'OtpLogin'>) {
  const { identifier } = route.params;
  const toast = useToast();
  const signIn = useSignIn();
  const [token, setToken] = useState(route.params.token);
  const [sendLoginOtp] = useSendLoginOtpMutation();
  const [verifyLoginOtp] = useVerifyLoginOtpMutation();
  const [serverError, setServerError] = useState('');
  const [sentAt, setSentAt] = useState(Date.now);
  const resendIn = secondsLeft(sentAt, OTP_RESEND_SECONDS, useNow(true));

  const { control, handleSubmit, formState } = useForm({
    resolver: yupResolver(otpCodeSchema),
    defaultValues: { code: '' },
  });

  const submit = handleSubmit(async ({ code }) => {
    setServerError('');
    try {
      await signIn(await verifyLoginOtp({ token, otp: code }).unwrap(), identifier);
    } catch (error) {
      showLoginError(error, setServerError);
    }
  });

  const code = useWatch({ control, name: 'code' });
  useEffect(() => {
    if (code.length === OTP_LENGTH && !formState.isSubmitting) {
      submit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const resend = async () => {
    try {
      setToken(await sendLoginOtp({ emailOrPhone: identifier, resend: true }).unwrap());
      setSentAt(Date.now());
      toast('New code sent');
    } catch (error) {
      showLoginError(error, setServerError);
    }
  };

  return (
    <Screen
      header={
        <AppHeader
          title="Enter code"
          subtitle="Sign in with OTP"
          onBack={navigation.goBack}
        />
      }
    >
      <AppText color={colors.muted}>
        We sent a {OTP_LENGTH}-digit code to <AppText weight="bold">{identifier}</AppText>
        .
      </AppText>
      <RHFTextField
        control={control}
        name="code"
        label="Verification code"
        required
        format={text => text.replace(/\D/g, '')}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={OTP_LENGTH}
        placeholder="••••"
        style={styles.code}
      />
      <ErrorBanner message={serverError} />
      <Button label="Verify" onPress={submit} loading={formState.isSubmitting} />
      <TextLink
        label={resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}
        disabled={resendIn > 0}
        onPress={resend}
        style={styles.resend}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  code: {
    height: 58,
    textAlign: 'center',
    fontSize: 28,
    fontFamily: fonts.regular,
    letterSpacing: 14,
  },
  resend: { alignSelf: 'center' },
});
