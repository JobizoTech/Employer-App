import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { colors, radius } from '@/theme';
import { AppText } from './AppText';

type Props = { title: string; text: string };

/** The design's picture and message for a list with nothing in it. */
export function EmptyState({ title, text }: Props) {
  return (
    <View style={styles.box}>
      <ClockArt />
      <AppText size={16} weight="bold" center>
        {title}
      </AppText>
      <AppText size={13} color={colors.muted} center style={styles.text}>
        {text}
      </AppText>
    </View>
  );
}

function ClockArt() {
  return (
    <Svg width={120} height={92} viewBox="0 0 120 92">
      <Circle cx={60} cy={46} r={42} fill={colors.blue} opacity={0.1} />
      <Ellipse cx={60} cy={86} rx={30} ry={4} fill={colors.blue} opacity={0.12} />
      <Circle cx={102} cy={22} r={4} fill={colors.accent} />
      <Circle cx={16} cy={66} r={3} fill={colors.accent} opacity={0.6} />
      <Circle cx={60} cy={46} r={24} fill={colors.blue} />
      <Path
        d="M60 32v14l10 7"
        fill="none"
        stroke={colors.onDark}
        strokeWidth={4}
        strokeLinecap="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 24,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.button,
  },
  text: { lineHeight: 20 },
});
