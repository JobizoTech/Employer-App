import { yupResolver } from '@hookform/resolvers/yup';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ScrollView, StyleSheet } from 'react-native';
import { errorMessage } from '@/features/auth/api/errors';
import { toPoc, useCreatePocMutation, type Poc } from '@/redux/apiSlices/jobApi';
import { BottomSheet, Button, ErrorBanner } from '@/shared/components';
import { RHFTextField } from '@/shared/form/RHFTextField';
import { spacing } from '@/theme';
import { pocSchema } from '../validation/schemas';

type Props = {
  existing: Poc[];
  onSave: (poc: Poc) => void;
  onClose: () => void;
};

export function PocEditor({ existing, onSave, onClose }: Props) {
  const { control, handleSubmit, setError } = useForm({
    resolver: yupResolver(pocSchema),
    defaultValues: pocSchema.getDefault(),
  });

  const [createPoc, { isLoading }] = useCreatePocMutation();
  const [failure, setFailure] = useState<string>();

  const close = () => {
    if (!isLoading) {
      onClose();
    }
  };

  const save = handleSubmit(async ({ name = '', email = '', phone = '' }) => {
    setFailure(undefined);
    if (existing.some(poc => poc.email.toLowerCase() === email)) {
      setError('email', { message: 'This email is already added' });
      return;
    }
    if (existing.some(poc => poc.phone === phone)) {
      setError('phone', { message: 'This number is already added' });
      return;
    }
    try {
      if (await createPoc({ name, email, phone }).unwrap()) {
        onSave(toPoc(name, email, phone));
      } else {
        setFailure('Error creating POC.');
      }
    } catch (error) {
      setFailure(errorMessage(error));
    }
  });

  return (
    <BottomSheet title="Add New POC (Shift In-Charge)" visible onClose={close}>
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <RHFTextField
          control={control}
          name="name"
          label="Full Name"
          placeholder="Enter full name"
          maxLength={60}
          required
        />
        <RHFTextField
          control={control}
          name="email"
          label="Email"
          placeholder="Enter email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          required
        />
        <RHFTextField
          control={control}
          name="phone"
          label="Contact Number"
          placeholder="10-digit mobile number"
          keyboardType="number-pad"
          maxLength={10}
          format={text => text.replace(/\D/g, '')}
          required
        />
      </ScrollView>
      <ErrorBanner message={failure} />
      <Button label="Save POC" onPress={save} loading={isLoading} />
      <Button variant="secondary" label="Cancel" onPress={close} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
});
