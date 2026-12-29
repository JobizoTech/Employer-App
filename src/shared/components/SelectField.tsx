import { useMemo, useState, type ReactNode } from 'react';
import {
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, sizes, spacing } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';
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
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => {
          Keyboard.dismiss();
          setOpen(true);
        }}
        style={[styles.trigger, invalid && styles.invalid, disabled && styles.disabled]}
      >
        <AppText
          size={16}
          numberOfLines={1}
          color={value ? colors.ink : colors.muted}
          style={styles.value}
        >
          {selected?.label || value || placeholder}
        </AppText>
        <Icon name="chevronDown" size={18} color={colors.muted} />
      </Pressable>

      <BottomSheet visible={open} title={title} onClose={close}>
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
      </BottomSheet>
    </>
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

type SheetProps = {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

function BottomSheet({ visible, title, onClose, children }: SheetProps) {
  const { bottom } = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.fill} behavior="padding">
        <Pressable accessibilityLabel="Close" style={styles.backdrop} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: bottom + spacing.xl }]}>
          <View style={styles.grabber} />
          <AppText size={18} weight="bold">
            {title}
          </AppText>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: sizes.control,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.input,
    backgroundColor: colors.surface,
  },
  invalid: { borderColor: colors.crit },
  disabled: { opacity: 0.55 },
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
  fill: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.backdrop },
  backdrop: { flex: 1 },
  sheet: {
    maxHeight: '80%',
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.line,
  },
});
