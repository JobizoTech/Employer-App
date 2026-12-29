import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Icon } from './Icon';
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
        <View style={styles.search}>
          <AppText size={12} color={colors.muted}>
            Search
          </AppText>
          <TextField
            accessibilityLabel="Search"
            placeholder="Search"
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
          />
        </View>
      )}
      <FlatList
        data={visibleOptions}
        keyExtractor={option => String(option.id ?? option.value)}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<AppText color={colors.muted}>{emptyText}</AppText>}
        renderItem={({ item, index }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: item.value === value }}
            onPress={() => {
              onChange(item.value);
              close();
            }}
            style={[styles.option, index > 0 && styles.divider]}
          >
            <View style={styles.text}>
              <AppText size={14} weight="semibold">
                {item.label}
              </AppText>
              {!!item.hint && (
                <AppText size={12} color={colors.muted}>
                  {item.hint}
                </AppText>
              )}
            </View>
            {item.value === value && <Icon name="check" size={18} color={colors.muted} />}
          </Pressable>
        )}
      />
      <Button label="Close" variant="secondary" onPress={close} />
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
  search: { gap: 6 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingVertical: 12,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.line },
  text: { flex: 1, gap: 1 },
});
