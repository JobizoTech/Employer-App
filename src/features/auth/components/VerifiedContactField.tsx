import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import {
  AppText,
  Button,
  FieldError,
  FormField,
  TextField,
  TextLink,
  type TextFieldProps,
} from '@/shared/components';
import { colors, radius, sizes, spacing } from '@/theme';
import type { ContactVerification } from '../hooks/useContactVerification';
import { OTP_LENGTH } from '../constants';
import { OtpBoxes } from './OtpBoxes';

type Props<T extends FieldValues> = Omit<TextFieldProps, 'value' | 'onChangeText'> & {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  verification: ContactVerification;
  isValid: (value: string) => boolean;
  invalidMessage: (value: string) => string;
  format?: (text: string) => string;
  destinationPrefix?: string;
  submitted: boolean;
};

export function VerifiedContactField<T extends FieldValues>({
  control,
  name,
  label,
  verification,
  isValid,
  invalidMessage,
  format,
  destinationPrefix = '',
  submitted,
  ...inputProps
}: Props<T>) {
  const { field, fieldState, formState } = useController({ control, name });
  const { isVerified, isPending, busy, sentTo, send } = verification;

  const needsVerification = submitted && !isVerified && !isPending;
  const error =
    fieldState.error?.message ??
    (needsVerification ? `Verify your ${label.toLowerCase()} to continue.` : undefined);
  const locked = isVerified || isPending || busy;

  const onVerify = () => {
    if (isValid(field.value)) {
      send();
    } else {
      control.setError(name, { message: invalidMessage(field.value) });
    }
  };

  return (
    <View style={styles.wrapper}>
      <FormField label={label} required error={error}>
        <View style={styles.row}>
          <View style={styles.input}>
            <TextField
              accessibilityLabel={label}
              {...inputProps}
              ref={field.ref}
              value={field.value}
              onChangeText={text => field.onChange(format ? format(text) : text)}
              onBlur={field.onBlur}
              invalid={!!error && formState.isDirty}
            />
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={locked}
            onPress={onVerify}
            style={[styles.verify, isVerified && styles.done, isPending && styles.sent]}
          >
            <AppText
              size={13}
              weight="bold"
              color={isVerified ? colors.onDark : colors.blue}
            >
              {isVerified ? '✓ Verified' : isPending ? 'OTP sent' : 'Verify'}
            </AppText>
          </Pressable>
        </View>
      </FormField>
      {isPending && (
        <OtpCard
          destination={`${destinationPrefix}${sentTo}`}
          verification={verification}
        />
      )}
    </View>
  );
}

const formatClock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

type OtpCardProps = {
  destination: string;
  verification: ContactVerification;
};

function OtpCard({ destination, verification }: OtpCardProps) {
  const { code, setCode, message, blocked, expiresIn, resendIn, canResend } =
    verification;

  useEffect(() => {
    if (code.length === OTP_LENGTH && !verification.busy) {
      verification.verify();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  return (
    <View style={styles.card}>
      <AppText size={13} color={colors.muted}>
        Enter the {OTP_LENGTH}-digit code sent to{' '}
        <AppText size={13} weight="bold">
          {destination}
        </AppText>
      </AppText>
      <OtpBoxes value={code} onChange={setCode} invalid={!!message} disabled={blocked} />
      {!!message && <FieldError message={message} />}
      <View style={styles.footer}>
        <AppText size={12.5} color={colors.muted}>
          {expiresIn > 0 ? `Code expires in ${formatClock(expiresIn)}` : 'Code expired'}
        </AppText>
        {canResend ? (
          <TextLink
            size={12.5}
            color={resendIn > 0 ? colors.muted : colors.blue}
            label={
              resendIn > 0 ? `Resend code in ${formatClock(resendIn)}` : 'Resend code'
            }
            disabled={resendIn > 0}
            onPress={verification.resend}
          />
        ) : (
          <AppText size={12.5} color={colors.muted}>
            Resend limit reached. Try again after 10 minutes.
          </AppText>
        )}
      </View>
      <Button
        variant="navy"
        label="Verify code"
        onPress={verification.verify}
        loading={verification.busy}
        disabled={blocked}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 14 },
  row: { flexDirection: 'row', gap: 8 },
  input: { flex: 1 },
  verify: {
    minWidth: 88,
    minHeight: sizes.control,
    borderRadius: radius.button,
    borderWidth: 1,
    borderColor: colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  done: { backgroundColor: colors.good, borderColor: colors.good },
  sent: { opacity: 0.45 },
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.card,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: spacing.sm,
  },
});
