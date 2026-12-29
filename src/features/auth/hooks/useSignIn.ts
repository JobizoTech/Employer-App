import { useNavigation } from '@react-navigation/native';
import { claimDraft } from '@/features/jobs/draft';
import type { ScreenProps } from '@/navigation/types';
import { useToast } from '@/shared/components';
import { saveSession } from '@/shared/session';
import { AuthError } from '../api/errors';

export function useSignIn() {
  const navigation = useNavigation<ScreenProps<'Login'>['navigation']>();
  const toast = useToast();

  return async (
    result: { accessToken: string | null; refreshToken: string | null },
    account: string,
  ) => {
    if (!result?.accessToken) {
      throw new AuthError('Could not log you in. Your account may need verification.');
    }
    await saveSession({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken ?? '',
    });
    await claimDraft(account);
    toast('Login Successful!');
    navigation.reset({
      index: 0,
      routes: [{ name: 'Main' }],
    });
  };
}
