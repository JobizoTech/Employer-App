import { Pressable, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/features/auth/api/errors';
import { AppText, Icon } from '@/shared/components';
import { colors, radius, spacing } from '@/theme';
import type { AttentionItem } from '../useAttention';
import { Card, LoadError } from './Section';

type Props = {
  items: AttentionItem[];
  isLoading: boolean;
  failed: boolean;
  onSelect: (target: AttentionItem['target']) => void;
  onRetry: () => void;
};

const TONES = {
  blue: { color: colors.blue, background: colors.infoBg },
  warn: { color: colors.warn, background: colors.warnBg },
  crit: { color: colors.crit, background: colors.critBg },
} as const;

export function AttentionList({ items, isLoading, failed, onSelect, onRetry }: Props) {
  if (failed && !items.length) {
    return <LoadError message={errorMessage(undefined)} onRetry={onRetry} />;
  }

  if (!items.length) {
    return (
      <Card>
        <AppText color={colors.muted}>
          {isLoading
            ? 'Loading...'
            : 'You are all caught up. Nothing needs your attention.'}
        </AppText>
      </Card>
    );
  }

  return (
    <Card style={styles.card}>
      {items.map((item, index) => {
        const { color, background } = TONES[item.tone];
        return (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            onPress={() => onSelect(item.target)}
            style={[styles.row, index > 0 && styles.divider]}
          >
            <View style={[styles.icon, { backgroundColor: background }]}>
              <Icon name={item.icon} color={color} />
            </View>
            <View style={styles.text}>
              <AppText size={15} weight="bold">
                {item.title}
              </AppText>
              <AppText size={12} color={colors.muted} numberOfLines={2}>
                {item.subtitle}
              </AppText>
            </View>
            <Icon name="chevronRight" size={20} color={colors.muted} />
          </Pressable>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 0 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.lg,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.line },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
});
