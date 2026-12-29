import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet } from 'react-native';
import { colors, sizes } from '@/theme';
import { AppText } from './AppText';
import { PickerField } from './PickerField';
import { TextField } from './TextField';

export type SelectOption = {
  id?: number;
  value: string;
  label: string;
  hint?: string;
};

type Props = {
  title: string;
  placeholder: string;
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  invalid?: boolean;
  disabled?: boolean;
  searchable?: boolean;
  emptyText?: string;
};

export function SelectField({
  title,
  placeholder,
  value,
  options,
  onChange,
  invalid,
  disabled,
  searchable,
  emptyText = 'No matches found.',
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const visibleOptions = useMemo(() => filterOptions(options, query), [options, query]);
  const selected = options.find(option => option.value === value);

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  return (
    <PickerField
      title={title}
      text={selected?.label || value}
      placeholder={placeholder}
      invalid={invalid}
      disabled={disabled}
      open={open}
      onOpen={() => setOpen(true)}
      onClose={close}
    >
      {searchable && (
        <TextField
          placeholder={placeholder}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
        />
      )}
      <FlatList
        data={visibleOptions}
        keyExtractor={option => String(option.id ?? option.value)}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<AppText color={colors.muted}>{emptyText}</AppText>}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: item.value === value }}
            onPress={() => {
              onChange(item.value);
              close();
            }}
            style={[styles.option, item.value === value && styles.active]}
          >
            <AppText size={15} style={styles.value}>
              {item.label}
            </AppText>
            {item.hint && (
              <AppText size={12} color={colors.muted}>
                {item.hint}
              </AppText>
            )}
          </Pressable>
        )}
      />
    </PickerField>
  );
}

function filterOptions(options: readonly SelectOption[], query: string) {
  const needle = query.trim().toLowerCase();
  return needle
    ? options.filter(option =>
        `${option.label} ${option.hint ?? ''}`.toLowerCase().includes(needle),
      )
    : options;
}

const styles = StyleSheet.create({
  value: { flex: 1 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: sizes.touch,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  active: { backgroundColor: colors.soft },
});
