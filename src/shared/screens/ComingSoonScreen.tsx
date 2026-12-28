import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { AppHeader, ComingSoon, Screen } from '@/shared/components';

type Props = NativeStackScreenProps<RootStackParamList, 'ComingSoon'>;

export function ComingSoonScreen({ navigation, route }: Props) {
  const { title, signedIn } = route.params;

  return (
    <Screen
      header={
        <AppHeader title={title} onBack={signedIn ? undefined : navigation.goBack} />
      }
    >
      <ComingSoon
        actionLabel={signedIn ? 'Log out' : 'Go back'}
        onAction={
          signedIn
            ? () => navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] })
            : navigation.goBack
        }
      />
    </Screen>
  );
}
