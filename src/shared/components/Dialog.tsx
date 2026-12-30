import type { ComponentProps } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/theme';
import { AppText } from './AppText';
import { Button } from './Button';

type Action = Pick<ComponentProps<typeof Button>, 'label' | 'variant' | 'onPress'>;

type Props = {
  visible: boolean;
  title: string;
  text: string;
  /** Buttons from top to bottom. */
  actions: Action[];
  /** A tap outside, or Android's back button. */
  onDismiss: () => void;
};

/** The design's popup, the same on iOS and Android (unlike Alert). */
export function Dialog({ visible, title, text, actions, onDismiss }: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.backdrop}>
        <Pressable
          accessibilityLabel="Close"
          style={StyleSheet.absoluteFill}
          onPress={onDismiss}
        />
        <View accessibilityViewIsModal style={styles.card}>
          <AppText size={17} weight="bold">
            {title}
          </AppText>
          <AppText color={colors.muted} style={styles.text}>
            {text}
          </AppText>
          <View style={styles.actions}>
            {actions.map(action => (
              <Button key={action.label} {...action} />
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: colors.backdrop,
  },
  card: {
    gap: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 18,
    backgroundColor: colors.surface,
    boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
  },
  text: { lineHeight: 21 },
  actions: { gap: spacing.sm },
});
