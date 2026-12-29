import Svg, { Path } from 'react-native-svg';
import { colors } from '@/theme';

const PATHS = {
  back: 'M15 6l-6 6 6 6',
  chevronDown: 'M6 9l6 6 6-6',
  check: 'M5 13l4 4L19 7',
  clock: 'M12 7v5l3 2M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z',
  lock: 'M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zM8 11V7a4 4 0 0 1 8 0v4M12 16h.01',
  circle: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z',
  circleCheck: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM8.5 12l2.5 2.5 4.5-5',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeOff:
    'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.400 0 10 7 10 7a18 18 0 0 1-3.2 4M6.6 6.6C3.700 8.500 2 12 2 12s3.600 7 10 7a9.7 9.7 0 0 0 5.400-1.6M9.900 9.900a3 3 0 0 0 4.200 4.200',
} as const;

export type IconName = keyof typeof PATHS;

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
};

export function Icon({ name, size = 22, color = colors.ink, strokeWidth = 1.8 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={PATHS[name]}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
