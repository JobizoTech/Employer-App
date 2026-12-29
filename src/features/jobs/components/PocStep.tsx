import { useState } from 'react';
import { useController, useWatch, type UseFormReturn } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/features/auth/api/errors';
import { useOrganizationUsersQuery, type Poc } from '@/redux/apiSlices/jobApi';
import { AppText, ErrorBanner, FormField, Icon, TextLink } from '@/shared/components';
import { RHFSelect } from '@/shared/form/RHFSelect';
import { RHFTextField } from '@/shared/form/RHFTextField';
import { colors, radius, sizes, spacing } from '@/theme';
import { FACILITIES } from '../constants';
import type { PostJobValues } from '../validation/schemas';
import { PocEditor } from './PocEditor';
import { StepCard } from './StepCard';

const ADD_NEW = 'add-new-poc';

export function PocStep({ form }: { form: UseFormReturn<PostJobValues> }) {
  const { control, setValue, clearErrors } = form;
  const addedPocs = useWatch({ control, name: 'addedPocs' });
  const facilities = useController({ control, name: 'facilities' });
  const [adding, setAdding] = useState(false);
  const selected = facilities.field.value;

  const users = useOrganizationUsersQuery();
  const serverPocs = users.data ?? [];
  // People added just now, until the server's list includes them.
  const people = [
    ...serverPocs,
    ...addedPocs.filter(poc => !serverPocs.some(item => item.value === poc.value)),
  ];

  const toggle = (value: string) => {
    facilities.field.onChange(
      selected.includes(value)
        ? selected.filter(item => item !== value)
        : [...selected, value],
    );
    clearErrors('otherFacility');
  };

  const addPoc = (poc: Poc) => {
    setValue('addedPocs', [...addedPocs, poc]);
    setValue('pocDetails', poc);
    setValue('poc', poc.value);
    clearErrors('poc');
    setAdding(false);
  };

  return (
    <StepCard icon="users" title="POC (Shift In-Charge) & On-Site Facilities">
      <RHFSelect
        control={control}
        name="poc"
        label="POC (Shift In-Charge)"
        placeholder={users.isFetching ? 'Loading...' : 'Select POC (Shift In-Charge)'}
        options={[
          { value: ADD_NEW, label: '➕ Add New POC (Shift In-Charge)' },
          ...people,
        ]}
        searchable
        required
        onValueChange={(value, previous) => {
          if (value === ADD_NEW) {
            setValue('poc', previous);
            // iOS cannot open a sheet while the dropdown is still closing.
            setTimeout(() => setAdding(true), 400);
          } else {
            setValue(
              'pocDetails',
              people.find(item => item.value === value),
            );
          }
        }}
      />
      {users.isError && (
        <>
          <ErrorBanner message={errorMessage(users.error)} />
          <TextLink label="Try again" onPress={users.refetch} />
        </>
      )}

      <FormField label="On-Site Facilities Provided">
        <View style={styles.list}>
          {FACILITIES.map(facility => {
            const checked = selected.includes(facility.value);
            return (
              <Pressable
                key={facility.value}
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
                onPress={() => toggle(facility.value)}
                style={styles.option}
              >
                <View style={[styles.box, checked && styles.checked]}>
                  {checked && <Icon name="check" size={14} color={colors.onDark} />}
                </View>
                <AppText>{facility.label}</AppText>
              </Pressable>
            );
          })}
        </View>
      </FormField>

      {selected.includes('other') && (
        <RHFTextField
          control={control}
          name="otherFacility"
          label="Describe the other facility"
        />
      )}

      {adding && (
        <PocEditor existing={people} onSave={addPoc} onClose={() => setAdding(false)} />
      )}
    </StepCard>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: sizes.touch,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.input,
  },
  box: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: colors.navy, borderColor: colors.navy },
});
