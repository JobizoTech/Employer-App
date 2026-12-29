import { skipToken } from '@reduxjs/toolkit/query/react';
import { useEffect, useState } from 'react';
import { useController, type UseFormReturn } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/features/auth/api/errors';
import {
  useCreateSkillMutation,
  useSkillsQuery,
  type Option,
} from '@/redux/apiSlices/jobApi';
import {
  AppText,
  ErrorBanner,
  FieldError,
  FormField,
  TextField,
  TextLink,
} from '@/shared/components';
import { colors, radius, sizes, spacing } from '@/theme';
import { skillNameError, type PostJobValues } from '../validation/schemas';

type Props = {
  form: UseFormReturn<PostJobValues>;
  /** The selected department's type id, once departments are loaded. */
  departmentType?: string;
  profession: string;
};

// The rest are behind a "+N" chip.
const VISIBLE = 3;

const sameName = (skill: Option, name: string) =>
  skill.label.toLowerCase() === name.toLowerCase();

/** Optional. Tap a skill to remove it, or type a new one. */
export function SkillsField({ form, departmentType, profession }: Props) {
  const { control, setValue, getValues } = form;
  const { field } = useController({ control, name: 'skills' });
  const [text, setText] = useState('');
  const [error, setError] = useState<string>();

  const list = useSkillsQuery(
    departmentType && profession
      ? { departmentType, professionalType: profession }
      : skipToken,
  );
  const [createSkill, { isLoading: creating }] = useCreateSkillMutation();
  const selected = field.value;
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? selected : selected.slice(0, VISIBLE);
  const hidden = selected.length - VISIBLE;

  // All skills start selected, once. Ones the user removes stay removed.
  const skillsKey = `${departmentType}:${profession}`;
  const loaded = list.currentData;
  useEffect(() => {
    if (loaded && getValues('skillsFor') !== skillsKey) {
      setValue('skills', loaded);
      setValue('skillsFor', skillsKey);
    }
  }, [loaded, skillsKey, getValues, setValue]);

  // A new skill belongs to the chosen department and profession.
  const canAdd = !!loaded && !creating && !!text.trim();

  const select = (skill: Option) => {
    const current = getValues('skills');
    if (!current.some(item => item.value === skill.value)) {
      // At the front, so the user sees it without opening the rest.
      setValue('skills', [skill, ...current]);
    }
    setText('');
  };

  const add = async () => {
    if (!canAdd || !departmentType) {
      return;
    }
    const name = text.trim();
    const problem = skillNameError(name);
    if (problem) {
      setError(problem);
      return;
    }
    // Do not create a skill the server already has.
    const existing = loaded.find(skill => sameName(skill, name));
    if (existing) {
      select(existing);
      return;
    }
    try {
      const created = await createSkill({
        name,
        department: departmentType,
        professionalType: profession,
      }).unwrap();
      // The user may have changed department or profession while we waited.
      if (getValues('skillsFor') === skillsKey) {
        select(created);
      }
    } catch (failure) {
      // The typed text stays, so the user can try again.
      setError(errorMessage(failure));
    }
  };

  return (
    <FormField label="Additional Skills">
      {selected.length === 0 && (
        <AppText size={13} color={colors.muted}>
          {list.isFetching ? 'Loading skills...' : 'No skills selected.'}
        </AppText>
      )}
      <View style={styles.chips}>
        {shown.map(skill => (
          <Pressable
            key={skill.value}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${skill.label}`}
            onPress={() =>
              field.onChange(selected.filter(item => item.value !== skill.value))
            }
            style={styles.chip}
          >
            <AppText size={13} weight="semibold">
              {skill.label} ✕
            </AppText>
          </Pressable>
        ))}
        {hidden > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              expanded ? 'Show fewer skills' : `Show ${hidden} more skills`
            }
            accessibilityState={{ expanded }}
            onPress={() => setExpanded(!expanded)}
            style={[styles.chip, styles.more]}
          >
            <AppText size={13} weight="bold" color={colors.blue}>
              {expanded ? 'Show less' : `+${hidden}`}
            </AppText>
          </Pressable>
        )}
      </View>

      {list.isError && (
        <>
          <ErrorBanner message={errorMessage(list.error)} />
          <TextLink label="Try again" onPress={list.refetch} />
        </>
      )}

      <View style={styles.row}>
        <View style={styles.input}>
          <TextField
            accessibilityLabel="Additional skill"
            placeholder="Type a skill"
            value={text}
            onChangeText={next => {
              setText(next);
              setError(undefined);
            }}
            onSubmitEditing={add}
            returnKeyType="done"
            invalid={!!error}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !canAdd, busy: creating }}
          disabled={!canAdd}
          onPress={add}
          style={[styles.add, !canAdd && styles.disabled]}
        >
          <AppText size={13} weight="bold" color={colors.accent}>
            {creating ? 'Adding...' : 'Add'}
          </AppText>
        </Pressable>
      </View>
      {error && <FieldError message={error} />}
    </FormField>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: sizes.touch,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: sizes.touch / 2,
  },
  more: { borderColor: colors.infoBg, backgroundColor: colors.infoBg },
  row: { flexDirection: 'row', gap: spacing.sm },
  input: { flex: 1 },
  add: {
    minHeight: sizes.control,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radius.input,
  },
  disabled: { opacity: 0.4 },
});
