import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AccountValues } from '@/features/auth/validation/schemas';

export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  OtpLogin: { identifier: string; token: string };
  SetPassword: { token: string; name: string };
  Register: undefined;
  Company: { account: AccountValues };
  Main: NavigatorScreenParams<TabParamList> | undefined;
  PostJob: undefined;
  ProfileSettings: undefined;
  ComingSoon: { title: string };
};

export type TabParamList = {
  Profile: undefined;
  Jobs: undefined;
  Dashboard: undefined;
  PostJobTab: undefined;
  ShiftLogs: undefined;
};

export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;
