import type { ReactNode } from 'react';
import {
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
import { Icon, type IconName } from './Icon';

type Props = {
  title: string;
  /** What the closed field shows. Empty means nothing is picked. */
  text: string;
  placeholder: string;
  icon?: IconName;
  invalid?: boolean;
  disabled?: boolean;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  /** Content of the bottom sheet. */
  children: ReactNode;
};

/** A tappable field that opens a bottom sheet. Used by select, date and time. */
export function PickerField({
  title,
  text,
  placeholder,
  icon = 'chevronDown',
  invalid,
  disabled,
  open,
  onOpen,
  onClose,
  children,
}: Props) {
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => {
          Keyboard.dismiss();
          onOpen();
        }}
        style={[styles.trigger, invalid && styles.invalid, disabled && styles.disabled]}
      >
        <AppText
          size={16}
          numberOfLines={1}
          color={text ? colors.ink : colors.muted}
          style={styles.value}
        >
          {text || placeholder}
        </AppText>
        <Icon name={icon} size={18} color={colors.muted} />
      </Pressable>

      <BottomSheet title={title} visible={open} onClose={onClose}>
        {children}
      </BottomSheet>
    </>
  );
}

type SheetProps = {
  /** Left out when the content has its own heading. */
  title?: string;
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
};

export function BottomSheet({ title, visible, onClose, children }: SheetProps) {
  const { bottom } = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.fill} behavior="padding">
        <Pressable accessibilityLabel="Close" style={styles.backdrop} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: bottom + spacing.xl }]}>
          <View style={styles.grabber} />
          {!!title && (
            <AppText size={18} weight="bold">
              {title}
            </AppText>
          )}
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
