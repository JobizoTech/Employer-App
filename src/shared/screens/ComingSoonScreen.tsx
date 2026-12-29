import type { ScreenProps } from '@/navigation/types';
import { AppHeader, ComingSoon, Screen } from '@/shared/components';

export function ComingSoonScreen({ navigation, route }: ScreenProps<'ComingSoon'>) {
  return (
    <Screen header={<AppHeader title={route.params.title} onBack={navigation.goBack} />}>
      <ComingSoon actionLabel="Go back" onAction={navigation.goBack} />
    </Screen>
  );
}
