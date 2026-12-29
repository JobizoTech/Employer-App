import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, tabBarSpace } from '@/theme';

type Props = {
  header?: ReactNode;
  /** Fixed buttons under the scrolling content. */
  footer?: ReactNode;
  /** Off-white page, for screens made of cards. */
  muted?: boolean;
  /** Set on tab screens so content clears the tab bar. */
  inTabs?: boolean;
  children: ReactNode;
};

export function Screen({ header, footer, muted, inTabs, children }: Props) {
  const { bottom } = useSafeAreaInsets();

  return (
    <View style={[styles.screen, muted && styles.muted]}>
      {header}
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          style={styles.flex}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.content,
            { paddingBottom: spacing.xxl + (footer ? 0 : bottom) },
            inTabs && { paddingBottom: bottom + tabBarSpace },
          ]}
        >
          {children}
        </ScrollView>
        {footer && (
          <View style={[styles.footer, { paddingBottom: bottom + 12 }]}>{footer}</View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  muted: { backgroundColor: colors.background },
  flex: { flex: 1 },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingTop: 12,
    paddingHorizontal: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.surface,
  },
  content: {
    flexGrow: 1,
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
});
