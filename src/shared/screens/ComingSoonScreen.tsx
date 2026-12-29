import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { AppHeader, ComingSoon, Screen } from '@/shared/components';
import { clearSession } from '@/shared/session';

type Props = NativeStackScreenProps<RootStackParamList, 'ComingSoon'>;

export function ComingSoonScreen({ navigation, route }: Props) {
  const { title, signedIn } = route.params;

  const logOut = async () => {
    await clearSession();
    navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
  };

  return (
    <Screen
      header={
        <AppHeader title={title} onBack={signedIn ? undefined : navigation.goBack} />
      }
    >
      <ComingSoon
        actionLabel={signedIn ? 'Log out' : 'Go back'}
        onAction={signedIn ? logOut : navigation.goBack}
      />
    </Screen>
  );
}
