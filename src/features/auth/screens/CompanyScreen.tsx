import { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import type { ScreenProps } from '@/navigation/types';
import {
  AppHeader,
  Button,
  ErrorBanner,
  Screen,
  StepProgress,
} from '@/shared/components';
import { RHFSelect } from '@/shared/form/RHFSelect';
import { RHFTextField } from '@/shared/form/RHFTextField';
import { authService, errorMessage } from '../api/authService';
import { CITY_OPTIONS, COMPANY_TYPE_OPTIONS } from '../constants';
import { companySchema } from '../validation/schemas';

export function CompanyScreen({ navigation, route }: ScreenProps<'Company'>) {
  const [serverError, setServerError] = useState('');
  const { control, handleSubmit, formState } = useForm({
    resolver: yupResolver(companySchema),
    defaultValues: {
      company: '',
      companyType: 'Hospital',
      city: '',
      role: '',
      website: '',
    },
    mode: 'onTouched',
  });

  const submit = handleSubmit(async values => {
    setServerError('');
    try {
      await authService.registerEmployer({ ...route.params.account, ...values });
      navigation.reset({
        index: 0,
        routes: [
          { name: 'ComingSoon', params: { title: 'Account created', signedIn: true } },
        ],
      });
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
        placeholder="Select type"
        options={COMPANY_TYPE_OPTIONS}
      />
      <RHFSelect
        control={control}
        name="city"
        label="Select City"
        required
        placeholder="Search city or state"
        options={CITY_OPTIONS}
        searchable
        allowCustom
      />
      <RHFTextField
        control={control}
        name="role"
        label="Role"
        required
        placeholder="e.g. HR Manager"
        maxLength={50}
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
