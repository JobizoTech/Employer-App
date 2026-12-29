import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, FormField, TextField } from '@/shared/components';
import { colors, radius, sizes, spacing } from '@/theme';

type Props = {
  value: string[];
  onChange: (skills: string[]) => void;
};

export function SkillsField({ value, onChange }: Props) {
  const [text, setText] = useState('');

  const add = () => {
    const skill = text.trim();
    if (skill && !value.includes(skill)) {
      onChange([...value, skill]);
    }
    setText('');
  };

  return (
    <FormField label="Additional Skills">
      {value.length > 0 && (
        <View style={styles.chips}>
          {value.map(skill => (
            <Pressable
              key={skill}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${skill}`}
              onPress={() => onChange(value.filter(item => item !== skill))}
              style={styles.chip}
            >
              <AppText size={13} weight="semibold">
                {skill} ✕
              </AppText>
            </Pressable>
          ))}
        </View>
      )}
      <View style={styles.row}>
        <View style={styles.input}>
          <TextField
            accessibilityLabel="Additional skill"
            placeholder="Type a skill"
            value={text}
            onChangeText={setText}
            onSubmitEditing={add}
            returnKeyType="done"
          />
        </View>
        <Pressable accessibilityRole="button" onPress={add} style={styles.add}>
          <AppText size={13} weight="bold" color={colors.accent}>
            Add
          </AppText>
        </Pressable>
      </View>
    </FormField>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: sizes.touch,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: sizes.touch / 2,
  },
  row: { flexDirection: 'row', gap: spacing.sm },
  input: { flex: 1 },
  add: {
    minHeight: sizes.control,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radius.input,
  },
});
