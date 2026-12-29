import type { ComponentProps } from 'react';
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import { FormField, SelectField } from '@/shared/components';

type Props<T extends FieldValues> = Omit<
  ComponentProps<typeof SelectField>,
  'value' | 'onChange' | 'invalid' | 'title'
> & {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  required?: boolean;
};

export function RHFSelect<T extends FieldValues>({
  control,
  name,
  label,
  required,
  ...selectProps
}: Props<T>) {
  const { field, fieldState } = useController({ control, name });
  const error = fieldState.error?.message;

  return (
    <FormField label={label} required={required} error={error}>
      <SelectField
        {...selectProps}
        title={label}
        value={field.value}
        onChange={field.onChange}
        invalid={!!error}
      />
    </FormField>
  );
}
