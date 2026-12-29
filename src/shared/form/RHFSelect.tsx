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
  /** Shown under the field while it is disabled. */
  disabledHint?: string;
  /** Called when the user picks a different value, to reset dependent fields. */
  onValueChange?: (value: string, previous: string) => void;
};

export function RHFSelect<T extends FieldValues>({
  control,
  name,
  label,
  required,
  disabledHint,
  onValueChange,
  ...selectProps
}: Props<T>) {
  const { field, fieldState } = useController({ control, name });
  const error = fieldState.error?.message;

  return (
    <FormField
      label={label}
      required={required}
      error={error}
      hint={selectProps.disabled ? disabledHint : undefined}
    >
      <SelectField
        {...selectProps}
        title={label}
        value={field.value}
        onChange={value => {
          if (value !== field.value) {
            const previous = field.value;
            field.onChange(value);
            onValueChange?.(value, previous);
          }
          // Marks the field as used, so its error updates straight away.
          field.onBlur();
        }}
        invalid={!!error}
      />
    </FormField>
  );
}
