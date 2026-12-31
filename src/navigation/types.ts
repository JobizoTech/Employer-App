import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Tab } from '@/features/jobs/useJobList';
import type { AccountValues } from '@/features/auth/validation/schemas';

export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  OtpLogin: { identifier: string; token: string };
  SetPassword: { token: string; name: string };
  Register: undefined;
  Company: { account: AccountValues };
  Main: NavigatorScreenParams<TabParamList> | undefined;
  /** "showPrevious" opens the list of earlier jobs to repost. */
  PostJob: { showPrevious?: boolean } | undefined;
  ProfileSettings: undefined;
  ComingSoon: { title: string };
};

export type TabParamList = {
  Profile: undefined;
  /** "tab" opens that status, as when coming from the Dashboard. */
  Jobs: { tab?: Tab } | undefined;
  Dashboard: undefined;
  PostJobTab: undefined;
  ShiftLogs: undefined;
};

export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;
