import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { ScrollView, StyleSheet } from 'react-native';
import { BottomSheet, Button } from '@/shared/components';
import { RHFTextField } from '@/shared/form/RHFTextField';
import { spacing } from '@/theme';
import { pocSchema } from '../validation/schemas';

/** A shift in-charge, shaped like a dropdown option. */
export type Poc = {
  value: string;
  label: string;
  hint: string;
  email: string;
  phone: string;
};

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

  const save = handleSubmit(({ name = '', email = '', phone = '' }) => {
    if (existing.some(poc => poc.email === email)) {
      setError('email', { message: 'This email is already added' });
    } else if (existing.some(poc => poc.phone === phone)) {
      setError('phone', { message: 'This number is already added' });
    } else {
      onSave({
        value: `new-${phone}`,
        label: name,
        hint: `Shift In-Charge · ${phone}`,
        email,
        phone,
      });
    }
  });

  return (
    <BottomSheet title="Add New POC (Shift In-Charge)" visible onClose={onClose}>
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
      <Button label="Save POC" onPress={save} />
      <Button variant="secondary" label="Cancel" onPress={onClose} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
});
