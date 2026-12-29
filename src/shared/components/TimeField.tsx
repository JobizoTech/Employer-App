import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/theme';
import { formatTime, timeSlots, todayISO } from '@/utils/date';
import { AppText } from './AppText';
import { Button } from './Button';
import { PickerField } from './PickerField';

type Props = {
  title: string;
  value: string;
  onChange: (value: string) => void;
  /** Day the time is for. Past times are hidden when it is today. */
  date: string;
  invalid?: boolean;
};

const PERIODS = [
  { label: 'Night', from: 0, to: 6 },
  { label: 'Morning', from: 6, to: 12 },
  { label: 'Afternoon', from: 12, to: 17 },
  { label: 'Evening', from: 17, to: 24 },
];

export function TimeField({ title, value, onChange, date, invalid }: Props) {
  const [open, setOpen] = useState(false);
  const slots = open ? timeSlots(date) : [];

  return (
    <PickerField
      title={title}
      text={value ? formatTime(value) : ''}
      placeholder="Select time"
      icon="clock"
      invalid={invalid}
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
    >
      <ScrollView contentContainerStyle={styles.list}>
        {date === todayISO() && <Label text="Past times are hidden for today" />}
        {slots.length === 0 && (
          <AppText>No time is left today. Choose another date.</AppText>
        )}
        {PERIODS.map(period => {
          const times = slots.filter(time => {
            const hour = Number(time.slice(0, 2));
            return hour >= period.from && hour < period.to;
          });
          if (!times.length) {
            return null;
          }
          return (
            <View key={period.label} style={styles.period}>
              <Label text={period.label} />
              <View style={styles.grid}>
                {times.map(time => {
                  const selected = time === value;
                  return (
                    <Pressable
                      key={time}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => {
                        onChange(time);
                        setOpen(false);
                      }}
                      style={[styles.slot, selected && styles.selected]}
                    >
                      <AppText
                        weight={selected ? 'bold' : 'regular'}
                        color={selected ? colors.onDark : colors.ink}
                      >
                        {formatTime(time)}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>
      <Button variant="secondary" label="Cancel" onPress={() => setOpen(false)} />
    </PickerField>
  );
}

function Label({ text }: { text: string }) {
  return (
    <AppText size={12} weight="bold" color={colors.muted}>
      {text}
    </AppText>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  period: { gap: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  slot: {
    width: '31.5%',
    height: 40,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.blue, borderColor: colors.blue },
});
