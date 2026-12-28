import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { yupResolver } from '@hookform/resolvers/yup';
import { useController, useForm, useWatch, type Control } from 'react-hook-form';
import type { ScreenProps } from '@/navigation/types';
import {
  AppHeader,
  AppText,
  Button,
  FieldError,
  FormField,
  Icon,
  Screen,
  SelectField,
  StepProgress,
  TextField,
} from '@/shared/components';
import { colors } from '@/theme';
import { SwitchPrompt } from '../components/SwitchPrompt';
import { VerifiedContactField } from '../components/VerifiedContactField';
import { COUNTRY_CODE, TERMS_URL, TITLE_OPTIONS } from '../constants';
import { useContactVerification } from '../hooks/useContactVerification';
import { isEmail, isMobile, mobileError } from '../validation/fields';
import { accountSchema, type AccountValues } from '../validation/schemas';

export function RegisterScreen({ navigation }: ScreenProps<'Register'>) {
  const { control, handleSubmit, formState } = useForm({
    resolver: yupResolver(accountSchema),
    defaultValues: { title: '', name: '', email: '', mobile: '', terms: false },
    mode: 'onTouched',
  });

  const email = useContactVerification('email', useWatch({ control, name: 'email' }));
  const mobile = useContactVerification('mobile', useWatch({ control, name: 'mobile' }));
  const submitted = formState.submitCount > 0;

  const submit = handleSubmit(account => {
    if (email.isVerified && mobile.isVerified) {
      navigation.navigate('Company', { account });
    }
  });

  return (
    <Screen
      header={
        <>
          <AppHeader
            title="Register as Employer"
            subtitle="Take your healthcare hiring to the next level"
            onBack={navigation.goBack}
          />
          <StepProgress label="Your account" step={1} total={2} />
        </>
      }
    >
      <FullNameField control={control} />
      <VerifiedContactField
        control={control}
        name="email"
        label="Email address"
        verification={email}
        isValid={isEmail}
        invalidMessage={value =>
          value.trim()
            ? 'Enter a valid email address, like name@hospital.com.'
            : 'Enter your email address.'
        }
        submitted={submitted}
        placeholder="name@hospital.example"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        maxLength={100}
      />
      <VerifiedContactField
        control={control}
        name="mobile"
        label="Phone Number"
        verification={mobile}
        isValid={isMobile}
        invalidMessage={value => mobileError(value) ?? ''}
        format={text => text.replace(/\D/g, '')}
        destinationPrefix={`${COUNTRY_CODE} `}
        submitted={submitted}
        placeholder="10-digit mobile"
        keyboardType="phone-pad"
        autoComplete="tel"
        maxLength={10}
      />
      <TermsField control={control} />
      <Button label="Continue" onPress={submit} />
      <SwitchPrompt
        question="Already have an account?"
        action="Log In"
        onPress={() => navigation.navigate('Login')}
      />
    </Screen>
  );
}

function FullNameField({ control }: { control: Control<AccountValues> }) {
  const title = useController({ control, name: 'title' });
  const name = useController({ control, name: 'name' });
  const error = title.fieldState.error?.message ?? name.fieldState.error?.message;

  return (
    <FormField label="Full Name" required error={error}>
      <View style={styles.row}>
        <View style={styles.title}>
          <SelectField
            title="Title"
            placeholder="Title"
            options={TITLE_OPTIONS}
            value={title.field.value}
            onChange={title.field.onChange}
            invalid={!!title.fieldState.error}
          />
        </View>
        <View style={styles.grow}>
          <TextField
            accessibilityLabel="Full Name"
            ref={name.field.ref}
            value={name.field.value}
            onChangeText={name.field.onChange}
            onBlur={name.field.onBlur}
            invalid={!!name.fieldState.error}
            placeholder="e.g. Manjeet Kumar"
            autoComplete="name"
            autoCapitalize="words"
            maxLength={60}
          />
        </View>
      </View>
    </FormField>
  );
}

function TermsField({ control }: { control: Control<AccountValues> }) {
  const { field, fieldState } = useController({ control, name: 'terms' });

  return (
    <View style={styles.terms}>
      <View style={styles.termsRow}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: field.value }}
          accessibilityLabel="Accept Terms and Conditions"
          hitSlop={11}
          onPress={() => field.onChange(!field.value)}
          style={[styles.checkbox, field.value && styles.checked]}
        >
          {field.value && (
            <Icon name="check" size={14} color={colors.onDark} strokeWidth={3} />
          )}
        </Pressable>
        <AppText size={13} style={styles.grow}>
          I agree to these{' '}
          <AppText
            size={13}
            color={colors.blue}
            accessibilityRole="link"
            onPress={() => Linking.openURL(TERMS_URL)}
            style={styles.underline}
          >
            Terms and Conditions
          </AppText>
          .
          <AppText size={13} weight="bold" color={colors.crit}>
            {' *'}
          </AppText>
        </AppText>
      </View>
      {fieldState.error?.message && <FieldError message={fieldState.error.message} />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  title: { width: 92 },
  grow: { flex: 1 },
  terms: { gap: 6 },
  termsRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: colors.blue, borderColor: colors.blue },
  underline: { textDecorationLine: 'underline' },
});
