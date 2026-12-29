import { useState } from 'react';
import { Alert } from 'react-native';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import type { ScreenProps } from '@/navigation/types';
import {
  AppHeader,
  Button,
  ErrorBanner,
  Screen,
  StepProgress,
  TextLink,
} from '@/shared/components';
import { RHFSelect } from '@/shared/form/RHFSelect';
import { RHFTextField } from '@/shared/form/RHFTextField';
import {
  useCompanyTypesQuery,
  useRegisterEmployerMutation,
} from '@/redux/apiSlices/authApi';
import { AuthError, errorMessage } from '../api/errors';
import { CITY_OPTIONS } from '../constants';
import { companySchema } from '../validation/schemas';

export function CompanyScreen({ navigation, route }: ScreenProps<'Company'>) {
  const [serverError, setServerError] = useState('');
  const companyTypes = useCompanyTypesQuery();
  const [registerEmployer] = useRegisterEmployerMutation();
  const { control, handleSubmit, formState } = useForm({
    resolver: yupResolver(companySchema),
    defaultValues: {
      company: '',
      companyType: '',
      employerCity: '',
      role: '',
      website: '',
    },
    mode: 'onTouched',
  });

  const submit = handleSubmit(async values => {
    setServerError('');
    try {
      const created = await registerEmployer({
        ...route.params.account,
        ...values,
      }).unwrap();
      if (!created) {
        throw new AuthError('Registration could not be completed. Please try again.');
      }
      Alert.alert(
        'Thank you for registering',
        'An email has been sent to you with the next steps.',
      );
      navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
    } catch (error) {
      setServerError(errorMessage(error));
    }
  });

  return (
    <Screen
      header={
        <>
          <AppHeader
            title="Your company"
            subtitle="Take your healthcare hiring to the next level"
            onBack={navigation.goBack}
          />
          <StepProgress label="Your company" step={2} total={2} />
        </>
      }
    >
      <RHFTextField
        control={control}
        name="company"
        label="Registered Company"
        required
        placeholder="e.g. MJ Hospitals & Clinics"
        maxLength={100}
      />
      <RHFSelect
        control={control}
        name="companyType"
        label="Type of Company"
        required
        placeholder={companyTypes.isFetching ? 'Loading…' : 'Select type'}
        options={companyTypes.data ?? []}
      />
      {companyTypes.isError && !companyTypes.isFetching && (
        <TextLink
          label="Could not load company types. Tap to retry."
          onPress={companyTypes.refetch}
        />
      )}
      <RHFSelect
        control={control}
        name="employerCity"
        label="Select City"
        required
        placeholder="Search city"
        options={CITY_OPTIONS}
        searchable
        emptyText="No city found"
      />
      <RHFTextField
        control={control}
        name="role"
        label="Role"
        required
        placeholder="e.g. HR Manager"
        maxLength={30}
      />
      <RHFTextField
        control={control}
        name="website"
        label="Website (Optional)"
        placeholder="www.hospital.com"
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={120}
      />
      <ErrorBanner message={serverError} />
      <Button
        label="Register as Employer"
        onPress={submit}
        loading={formState.isSubmitting}
      />
    </Screen>
  );
}
