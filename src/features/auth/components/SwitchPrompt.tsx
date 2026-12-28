import { StyleSheet, View } from 'react-native';
import { AppText, TextLink } from '@/shared/components';
import { colors } from '@/theme';

type Props = {
  question: string;
  action: string;
  onPress: () => void;
  onHelp?: () => void;
};

export function SwitchPrompt({ question, action, onPress, onHelp }: Props) {
  return (
    <View style={styles.row}>
      <AppText color={colors.muted}>{question}</AppText>
      <TextLink size={14} label={action} onPress={onPress} />
      {onHelp && (
        <>
          <AppText color={colors.muted}>·</AppText>
          <TextLink size={14} label="Need help?" onPress={onHelp} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 6,
  },
});
