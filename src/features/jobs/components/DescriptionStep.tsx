import { useController, type UseFormReturn } from 'react-hook-form';
import { Alert, Pressable, StyleSheet } from 'react-native';
import { AppText, FieldError, TextField, useToast } from '@/shared/components';
import { colors, radius, sizes } from '@/theme';
import { MAX_DESCRIPTION } from '../constants';
import { writeDescription } from '../description';
import type { PostJobValues } from '../validation/schemas';
import { StepCard } from './StepCard';

export function DescriptionStep({ form }: { form: UseFormReturn<PostJobValues> }) {
  const { control, setValue, getValues, clearErrors } = form;
  const { field, fieldState } = useController({ control, name: 'jobDescription' });
  const toast = useToast();
  const error = fieldState.error?.message;

  const generate = () => {
    const text = writeDescription(getValues(), 'full').slice(0, MAX_DESCRIPTION);
    field.onChange(text);
    setValue('generatedDescription', text);
    setValue('descriptionKind', 'full');
    clearErrors('jobDescription');
    toast('Description generated');
  };

  // Text the user typed is never replaced without asking.
  const askToGenerate = () => {
    if (!field.value?.trim() || field.value === getValues('generatedDescription')) {
      generate();
      return;
    }
    Alert.alert('Replace the description?', 'Your typed text will be replaced.', [
      { text: 'Keep mine', style: 'cancel' },
      { text: 'Replace', onPress: generate },
    ]);
  };

  return (
    <StepCard
      icon="file"
      title="Job Description"
      action={
        <Pressable
          accessibilityRole="button"
          onPress={askToGenerate}
          style={styles.generate}
        >
          <AppText size={13} weight="bold" color={colors.accent}>
            Generate with AI
          </AppText>
        </Pressable>
      }
    >
      <TextField
        accessibilityLabel="Job Description"
        placeholder="Enter detailed job description, requirements, and special instructions..."
        multiline
        maxLength={MAX_DESCRIPTION}
        value={field.value}
        onChangeText={field.onChange}
        onBlur={field.onBlur}
        invalid={!!error}
        style={styles.input}
      />
      {error && <FieldError message={error} />}
      <AppText size={12} color={colors.muted}>
        {field.value?.length ?? 0} / {MAX_DESCRIPTION}
      </AppText>
    </StepCard>
  );
}

const styles = StyleSheet.create({
  generate: {
    minHeight: sizes.touch,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radius.input,
    justifyContent: 'center',
  },
  input: { height: 260, paddingVertical: 12, textAlignVertical: 'top' },
});
