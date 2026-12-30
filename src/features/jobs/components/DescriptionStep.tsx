import { useEffect } from 'react';
import { useController, useWatch, type UseFormReturn } from 'react-hook-form';
import { Alert, Pressable, StyleSheet } from 'react-native';
import { errorMessage } from '@/features/auth/api/errors';
import {
  useLazyGenerateDescriptionQuery,
  useStandardDescriptionsQuery,
} from '@/redux/apiSlices/jobApi';
import {
  AppText,
  ErrorBanner,
  FieldError,
  TextField,
  TextLink,
  useToast,
} from '@/shared/components';
import { colors, radius, sizes } from '@/theme';
import { MAX_AI_USES, MAX_DESCRIPTION } from '../constants';
import type { PostJobValues } from '../validation/schemas';
import { StepCard } from './StepCard';

const same = (a: string | null, b = '') => a?.toLowerCase() === b.toLowerCase();

export function DescriptionStep({ form }: { form: UseFormReturn<PostJobValues> }) {
  const { control, setValue, getValues, clearErrors } = form;
  const { field, fieldState } = useController({ control, name: 'jobDescription' });
  const aiUses = useWatch({ control, name: 'aiUses' });
  const toast = useToast();
  const error = fieldState.error?.message;

  const standard = useStandardDescriptionsQuery();
  const [generateDescription, ai] = useLazyGenerateDescriptionQuery();
  const usesLeft = MAX_AI_USES - aiUses;
  const canGenerate = usesLeft > 0 && !ai.isFetching;

  useEffect(() => {
    if (!standard.data) {
      return;
    }
    const values = getValues();
    const choices = [
      values.department,
      values.profession,
      values.qualification,
      values.specialization,
      values.experience,
    ].join();
    if (values.descriptionFor === choices) {
      return;
    }
    setValue('descriptionFor', choices);
    if (values.jobDescription && values.jobDescription !== values.generatedDescription) {
      return;
    }
    const match = standard.data.find(
      item =>
        item.profession === values.professionName &&
        same(item.experience, values.experienceName) &&
        same(item.specialization, values.specializationName),
    );
    const text = match?.description ?? '';
    setValue('jobDescription', text);
    setValue('generatedDescription', text);
    if (text) {
      clearErrors('jobDescription');
    }
  }, [standard.data, getValues, setValue, clearErrors]);

  const generate = async () => {
    const { department, profession, qualification, specialization, experience } =
      getValues();
    try {
      const text = await generateDescription({
        department,
        profession,
        qualification,
        specialization,
        experience,
      }).unwrap();
      if (!text) {
        toast('Could not generate a description.', 'error');
        return;
      }
      setValue('jobDescription', text);
      setValue('generatedDescription', text);
      // Only a description that arrives counts towards the limit.
      setValue('aiUses', getValues('aiUses') + 1);
      clearErrors('jobDescription');
      toast('Description generated');
    } catch (failure) {
      toast(errorMessage(failure), 'error');
    }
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
          accessibilityState={{ disabled: !canGenerate, busy: ai.isFetching }}
          disabled={!canGenerate}
          onPress={askToGenerate}
          style={[styles.generate, !canGenerate && styles.disabled]}
        >
          <AppText size={13} weight="bold" color={colors.accent}>
            {ai.isFetching ? 'Generating...' : 'Generate with AI'}
          </AppText>
        </Pressable>
      }
    >
      <TextField
        accessibilityLabel="Job Description"
        placeholder={
          standard.isFetching
            ? 'Loading description...'
            : 'Enter detailed job description, requirements, and special instructions...'
        }
        multiline
        editable={!ai.isFetching}
        maxLength={MAX_DESCRIPTION}
        value={field.value}
        onChangeText={field.onChange}
        onBlur={field.onBlur}
        invalid={!!error}
        style={styles.input}
      />
      {error && <FieldError message={error} />}
      {standard.isError && (
        <>
          <ErrorBanner message={errorMessage(standard.error)} />
          <TextLink label="Try again" onPress={standard.refetch} />
        </>
      )}
      <AppText size={12} color={colors.muted}>
        {field.value?.length ?? 0} / {MAX_DESCRIPTION} · AI uses left: {usesLeft}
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
  disabled: { opacity: 0.4 },
  input: { height: 260, paddingVertical: 12, textAlignVertical: 'top' },
});
