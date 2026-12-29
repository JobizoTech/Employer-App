import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, sizes } from '@/theme';
import { formatDate, monthName, parseDate, toISODate } from '@/utils/date';
import { AppText } from './AppText';
import { Button } from './Button';
import { PickerField } from './PickerField';

type Props = {
  title: string;
  value: string;
  onChange: (value: string) => void;
  /** First and last dates that can be picked. */
  min: string;
  max: string;
  invalid?: boolean;
};

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function DateField({ title, value, onChange, min, max, invalid }: Props) {
  const [open, setOpen] = useState(false);
  // First day of the month on screen.
  const [month, setMonth] = useState(() => parseDate(value || min));

  const show = () => {
    setMonth(parseDate(value && value > min ? value : min));
    setOpen(true);
  };

  const year = month.getFullYear();
  const index = month.getMonth();
  const blanks = new Date(year, index, 1).getDay();
  const days = new Date(year, index + 1, 0).getDate();
  const cells = [
    ...Array<null>(blanks).fill(null),
    ...Array.from({ length: days }, (_, day) =>
      toISODate(new Date(year, index, day + 1)),
    ),
  ];
  const monthKey = toISODate(new Date(year, index, 1)).slice(0, 7);

  const arrow = (step: number, label: string, disabled: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() => setMonth(new Date(year, index + step, 1))}
      style={[styles.arrow, disabled && styles.disabled]}
    >
      <AppText size={20}>{step < 0 ? '‹' : '›'}</AppText>
    </Pressable>
  );

  return (
    <PickerField
      title={title}
      text={value ? formatDate(value) : ''}
      placeholder="Select date"
      invalid={invalid}
      open={open}
      onOpen={show}
      onClose={() => setOpen(false)}
    >
      <View style={styles.monthRow}>
        {arrow(-1, 'Previous month', monthKey <= min.slice(0, 7))}
        <AppText weight="bold">
          {monthName(index)} {year}
        </AppText>
        {arrow(1, 'Next month', monthKey >= max.slice(0, 7))}
      </View>

      <View style={styles.grid}>
        {WEEKDAYS.map(day => (
          <View key={day} style={styles.cell}>
            <AppText size={11} color={colors.muted}>
              {day}
            </AppText>
          </View>
        ))}
        {cells.map((date, position) => {
          if (!date) {
            return <View key={position} style={styles.cell} />;
          }
          const selected = date === value;
          const disabled = date < min || date > max;
          return (
            <Pressable
              key={date}
              accessibilityRole="button"
              accessibilityLabel={formatDate(date)}
              accessibilityState={{ selected, disabled }}
              disabled={disabled}
              onPress={() => {
                onChange(date);
                setOpen(false);
              }}
              style={[
                styles.cell,
                selected && styles.selected,
                disabled && styles.disabled,
              ]}
            >
              <AppText
                weight={selected ? 'bold' : 'regular'}
                color={selected ? colors.onDark : colors.ink}
              >
                {Number(date.slice(8))}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <Button variant="secondary" label="Cancel" onPress={() => setOpen(false)} />
    </PickerField>
  );
}

const styles = StyleSheet.create({
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  arrow: {
    width: sizes.touch,
    height: sizes.touch,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: `${100 / 7}%`,
    height: 40,
    borderRadius: radius.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.blue },
  disabled: { opacity: 0.28 },
});
