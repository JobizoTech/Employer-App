import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AccountValues } from '@/features/auth/validation/schemas';

export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  OtpLogin: { identifier: string; token: string };
  SetPassword: { token: string; name: string };
  Register: undefined;
  Company: { account: AccountValues };
  ComingSoon: { title: string; signedIn?: boolean };
};

export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;
