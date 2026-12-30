import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { colors, radius } from '@/theme';
import { AppText } from './AppText';
import { Button } from './Button';

type Props = {
  title: string;
  text: string;
  art?: keyof typeof ART;
  /** An optional button under the message. */
  action?: { label: string; onPress: () => void };
};

/** The design's picture and message for a list with nothing in it. */
export function EmptyState({ title, text, art = 'clock', action }: Props) {
  return (
    <View style={styles.box}>
      <Art name={art} />
      <AppText size={16} weight="bold" center>
        {title}
      </AppText>
      <AppText size={13} color={colors.muted} center style={styles.text}>
        {text}
      </AppText>
      {action && (
        <View style={styles.action}>
          <Button variant="secondary" label={action.label} onPress={action.onPress} />
        </View>
      )}
    </View>
  );
}

// The picture in the middle of each kind of empty list.
const ART = {
  clock: (
    <>
      <Circle cx={60} cy={46} r={24} fill={colors.blue} />
      <Path
        d="M60 32v14l10 7"
        fill="none"
        stroke={colors.onDark}
        strokeWidth={4}
        strokeLinecap="round"
      />
    </>
  ),
  bag: (
    <>
      <Rect x={36} y={34} width={48} height={34} rx={6} fill={colors.blue} />
      <Path
        d="M50 34v-5a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v5"
        fill="none"
        stroke={colors.blue}
        strokeWidth={4}
      />
      <Rect x={36} y={46} width={48} height={4} fill={colors.onDark} opacity={0.7} />
    </>
  ),
  search: (
    <>
      <Circle cx={55} cy={42} r={19} fill="none" stroke={colors.blue} strokeWidth={6} />
      <Path d="M69 56l15 14" stroke={colors.blue} strokeWidth={7} strokeLinecap="round" />
      <Path
        d="M48 35l14 14M62 35L48 49"
        stroke={colors.accent}
        strokeWidth={4}
        strokeLinecap="round"
      />
    </>
  ),
};

function Art({ name }: { name: keyof typeof ART }) {
  return (
    <Svg width={120} height={92} viewBox="0 0 120 92">
      <Circle cx={60} cy={46} r={42} fill={colors.blue} opacity={0.1} />
      <Ellipse cx={60} cy={86} rx={30} ry={4} fill={colors.blue} opacity={0.12} />
      <Circle cx={102} cy={22} r={4} fill={colors.accent} />
      <Circle cx={16} cy={66} r={3} fill={colors.accent} opacity={0.6} />
      {ART[name]}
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
  action: { marginTop: 8 },
});
