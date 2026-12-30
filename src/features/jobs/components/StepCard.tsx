import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Icon } from '@/shared/components';
import type { IconName } from '@/shared/components/Icon';
import { colors, radius, spacing } from '@/theme';

type Props = {
  icon: IconName;
  title: string;
  /** Shown at the right of the heading. */
  action?: ReactNode;
  children: ReactNode;
};

export function StepCard({ icon, title, action, children }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <View style={styles.headingIcon}>
          <Icon name={icon} size={20} color={colors.onDark} />
        </View>
        <AppText accessibilityRole="header" size={16} weight="bold" style={styles.title}>
          {title}
        </AppText>
        {action}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    boxShadow: '0 8px 20px rgba(14,26,51,0.05)',
  },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { flex: 1 },
  headingIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.input,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blue,
    experimental_backgroundImage: `linear-gradient(135deg, ${colors.blue} 45%, ${colors.accent})`,
  },
});
