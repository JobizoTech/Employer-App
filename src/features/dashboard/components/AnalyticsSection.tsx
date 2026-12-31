import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { errorMessage } from '@/features/auth/api/errors';
import type { DashboardStats } from '@/redux/apiSlices/dashboardApi';
import { AppText } from '@/shared/components';
import { colors, fonts, spacing } from '@/theme';
import { Card, LoadError } from './Section';

type Props = { stats?: DashboardStats; error?: unknown; onRetry: () => void };

// The charts are drawn on the design's own grid, 320 wide, and scale to fit.
const WIDTH = 320;
const BARS = { height: 190, floor: 150, plot: 130, left: 44, step: 46, width: 30 };
const DONUT = { height: 170, x: 90, y: 85, radius: 54, thickness: 26 };
const ROWS = { height: 190, labelWidth: 110, longest: 170, step: 34, bar: 14 };

const PROFESSION_COLORS = [colors.blue, colors.accent, colors.accentBright];
const MAX_NAME = 18;

const axisText = { fontFamily: fonts.regular, fontSize: 10, fill: colors.muted };

function Chart({
  title,
  height,
  isEmpty,
  label,
  children,
}: {
  title: string;
  height: number;
  isEmpty: boolean;
  /** Read out in place of the drawing. */
  label: string;
  children: ReactNode;
}) {
  return (
    <Card style={styles.card}>
      <AppText size={15} weight="bold">
        {title}
      </AppText>
      {isEmpty ? (
        <AppText color={colors.muted}>No data yet.</AppText>
      ) : (
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={label}
          style={{ aspectRatio: WIDTH / height }}
        >
          <Svg width="100%" height="100%" viewBox={`0 0 ${WIDTH} ${height}`}>
            {children}
          </Svg>
        </View>
      )}
    </Card>
  );
}

/** Three equal steps that reach the highest bar. 24 and above step in fours. */
function axisTicks(highest: number) {
  const step =
    highest <= 3
      ? 1
      : highest <= 12
      ? Math.ceil(highest / 3)
      : Math.ceil(highest / 12) * 4;
  return [0, step, step * 2, step * 3];
}

function MonthlyBars({ months }: { months: DashboardStats['monthlyJobs'] }) {
  const ticks = axisTicks(Math.max(...months.map(({ count }) => count)));
  const top = ticks[ticks.length - 1];

  return (
    <>
      {ticks.map(tick => {
        const y = BARS.floor - (tick / top) * BARS.plot;
        return (
          <G key={tick}>
            <Line x1={28} x2={312} y1={y} y2={y} stroke={colors.line} />
            <SvgText {...axisText} x={22} y={y + 3} textAnchor="end">
              {tick}
            </SvgText>
          </G>
        );
      })}
      {months.map(({ month, count }, index) => {
        const height = (count / top) * BARS.plot;
        const x = BARS.left + index * BARS.step;
        const middle = x + BARS.width / 2;
        return (
          <G key={month}>
            <Rect
              x={x}
              y={BARS.floor - height}
              width={BARS.width}
              height={height}
              rx={4}
              // The current month stands out.
              fill={index === months.length - 1 ? colors.accent : colors.blue}
            />
            <SvgText
              {...axisText}
              fontFamily={fonts.semibold}
              fill={colors.ink}
              x={middle}
              y={BARS.floor - height - 5}
              textAnchor="middle"
            >
              {count}
            </SvgText>
            <SvgText {...axisText} x={middle} y={168} textAnchor="middle">
              {month}
            </SvgText>
          </G>
        );
      })}
    </>
  );
}

function ProfessionDonut({ mix }: { mix: DashboardStats['professionMix'] }) {
  const circumference = 2 * Math.PI * DONUT.radius;
  const total = mix.reduce((sum, { percent }) => sum + percent, 0);
  let drawn = 0;

  return (
    <>
      {/* Turned so the first slice starts at the top. */}
      <G rotation={-90} origin={`${DONUT.x}, ${DONUT.y}`}>
        {mix.map(({ label, percent }, index) => {
          const length = (percent / 100) * circumference;
          const offset = -drawn;
          drawn += length;
          return (
            <Circle
              key={label}
              cx={DONUT.x}
              cy={DONUT.y}
              r={DONUT.radius}
              fill="none"
              stroke={PROFESSION_COLORS[index]}
              strokeWidth={DONUT.thickness}
              strokeDasharray={[length, circumference - length]}
              strokeDashoffset={offset}
            />
          );
        })}
      </G>
      <SvgText
        fontFamily={fonts.bold}
        fontSize={16}
        fill={colors.ink}
        x={DONUT.x}
        y={90}
        textAnchor="middle"
      >
        {`${Math.round(total)}%`}
      </SvgText>
      {mix.map(({ label, percent }, index) => (
        <G key={label}>
          <Rect
            x={190}
            y={48 + index * 30}
            width={12}
            height={12}
            rx={3}
            fill={PROFESSION_COLORS[index]}
          />
          <SvgText
            {...axisText}
            fontSize={12}
            fill={colors.ink}
            x={210}
            y={58 + index * 30}
          >
            {`${label} ${Math.round(percent)}%`}
          </SvgText>
        </G>
      ))}
    </>
  );
}

const shortName = (name: string) =>
  name.length > MAX_NAME ? `${name.slice(0, MAX_NAME - 1).trim()}…` : name;

function SpecializationBars({ items }: { items: DashboardStats['topSpecializations'] }) {
  const highest = Math.max(1, ...items.map(({ percent }) => percent));

  return (
    <>
      {items.map(({ name, percent }, index) => {
        const y = 14 + index * ROWS.step;
        const width = (percent / highest) * ROWS.longest;
        return (
          <G key={name}>
            <SvgText {...axisText} fontSize={11} fill={colors.ink} x={0} y={y + 9}>
              {shortName(name)}
            </SvgText>
            <Rect
              x={ROWS.labelWidth}
              y={y}
              width={width}
              height={ROWS.bar}
              rx={4}
              fill={index ? colors.blue : colors.accent}
            />
            <SvgText
              {...axisText}
              fontFamily={fonts.semibold}
              x={ROWS.labelWidth + width + 6}
              y={y + 11}
            >
              {`${Math.round(percent)}%`}
            </SvgText>
          </G>
        );
      })}
    </>
  );
}

export function AnalyticsSection({ stats, error, onRetry }: Props) {
  if (!stats) {
    return error ? (
      <LoadError message={errorMessage(error)} onRetry={onRetry} />
    ) : (
      <Card>
        <AppText color={colors.muted}>Loading...</AppText>
      </Card>
    );
  }

  const { monthlyJobs, professionMix, topSpecializations } = stats;

  return (
    <View style={styles.charts}>
      <Chart
        title="Job Activity Over Time"
        height={BARS.height}
        isEmpty={monthlyJobs.every(({ count }) => !count)}
        label={`Jobs posted per month: ${monthlyJobs
          .map(({ month, count }) => `${month} ${count}`)
          .join(', ')}`}
      >
        <MonthlyBars months={monthlyJobs} />
      </Chart>
      <Chart
        title="Profession Distribution"
        height={DONUT.height}
        isEmpty={professionMix.every(({ percent }) => !percent)}
        label={professionMix
          .map(({ label, percent }) => `${label} ${Math.round(percent)}%`)
          .join(', ')}
      >
        <ProfessionDonut mix={professionMix} />
      </Chart>
      <Chart
        title="Top 5 Specializations"
        height={ROWS.height}
        isEmpty={!topSpecializations.length}
        label={topSpecializations
          .map(({ name, percent }) => `${name} ${Math.round(percent)}%`)
          .join(', ')}
      >
        <SpecializationBars items={topSpecializations} />
      </Chart>
    </View>
  );
}

const styles = StyleSheet.create({
  charts: { gap: spacing.md },
  card: { gap: 12, padding: 14 },
});
