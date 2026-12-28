import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import { FormField, TextField, type TextFieldProps } from '@/shared/components';

type Props<T extends FieldValues> = Omit<TextFieldProps, 'value' | 'onChangeText'> & {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  required?: boolean;
  format?: (text: string) => string;
};

export function RHFTextField<T extends FieldValues>({
  control,
  name,
  label,
  required,
  format,
  ...inputProps
}: Props<T>) {
  const { field, fieldState } = useController({ control, name });
  const error = fieldState.error?.message;

  return (
    <FormField label={label} required={required} error={error}>
      <TextField
        accessibilityLabel={label}
        {...inputProps}
        ref={field.ref}
        value={field.value}
        onChangeText={text => field.onChange(format ? format(text) : text)}
        onBlur={field.onBlur}
        invalid={!!error}
      />
    </FormField>
  );
}
