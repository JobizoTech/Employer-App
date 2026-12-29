import { useEffect } from 'react';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import { errorMessage } from '@/features/auth/api/errors';
import type { Option } from '@/redux/apiSlices/jobApi';
import { ErrorBanner, TextLink } from '@/shared/components';
import { RHFSelect } from '@/shared/form/RHFSelect';
import type { PostJobValues } from '../validation/schemas';

// Each list depends on the choices before it.
const CHAIN = [
  'branch',
  'department',
  'profession',
  'qualification',
  'specialization',
  'experience',
] as const;

type Props = {
  form: UseFormReturn<PostJobValues>;
  name: (typeof CHAIN)[number];
  label: string;
  list: {
    currentData?: Option[];
    isFetching: boolean;
    isError: boolean;
    error?: unknown;
    refetch: () => void;
  };
};

/** A required dropdown filled from the server. The value is the server id. */
export function LookupSelect({ form, name, label, list }: Props) {
  const { control, setValue, getValues } = form;
  const index = CHAIN.indexOf(name);
  const parent = CHAIN[index - 1];
  const parentValue = useWatch({ control, name: parent ?? name });
  const options = list.currentData;
  const lower = label.toLowerCase();

  const keepName = (id: string) =>
    setValue(`${name}Name`, options?.find(item => item.value === id)?.label ?? '');

  const choose = (id: string) => {
    keepName(id);
    CHAIN.slice(index + 1).forEach(later => {
      setValue(later, '');
      setValue(`${later}Name`, '');
    });
    // Skills depend on the department and profession.
    if (index <= CHAIN.indexOf('profession')) {
      setValue('skills', []);
      setValue('skillsFor', '');
    }
  };

  // A reposted job may hold a choice the server no longer offers.
  const value = useWatch({ control, name });
  const gone = !!value && !!options && !options.some(item => item.value === value);
  useEffect(() => {
    if (gone) {
      CHAIN.slice(index).forEach(field => {
        setValue(field, '');
        setValue(`${field}Name`, '');
      });
      if (index <= CHAIN.indexOf('profession')) {
        setValue('skills', []);
        setValue('skillsFor', '');
      }
    }
  }, [gone, index, setValue]);

  // A list with one item is selected for the user. Not for branches.
  useEffect(() => {
    if (parent && options?.length === 1 && !getValues(name)) {
      setValue(name, options[0].value, { shouldValidate: true });
      setValue(`${name}Name`, options[0].label);
    }
  }, [parent, name, options, getValues, setValue]);

  return (
    <>
      <RHFSelect
        control={control}
        name={name}
        label={label}
        placeholder={list.isFetching ? 'Loading...' : `Select ${lower}`}
        // Until the list arrives, show the name already known for the value.
        options={options ?? [{ value, label: getValues(`${name}Name`) }]}
        onValueChange={choose}
        emptyText={list.isFetching ? 'Loading...' : `No ${lower} options found.`}
        disabled={!!parent && !parentValue}
        disabledHint={parent && `Select a ${parent} first`}
        searchable
        required
      />
      {list.isError && (
        <>
          <ErrorBanner message={errorMessage(list.error)} />
          <TextLink label="Try again" onPress={list.refetch} />
        </>
      )}
    </>
  );
}
