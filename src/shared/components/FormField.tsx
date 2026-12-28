import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { AppText } from './AppText';

type Props = {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
};

export function FormField({ label, required, error, children }: Props) {
  return (
    <View style={styles.field}>
      <AppText size={13} weight="semibold">
        {label}
        {required && (
          <AppText size={13} weight="bold" color={colors.crit}>
            {' *'}
          </AppText>
        )}
      </AppText>
      {children}
      {error && <FieldError message={error} />}
    </View>
  );
}

export function FieldError({ message }: { message: string }) {
  return (
    <AppText accessibilityRole="alert" size={12.5} weight="semibold" color={colors.crit}>
      {message}
    </AppText>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
});
