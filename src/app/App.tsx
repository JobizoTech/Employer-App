import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '@/navigation/RootNavigator';
import { ToastProvider } from '@/shared/components';
import { store } from '@/redux/store';

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ToastProvider>
          <RootNavigator />
        </ToastProvider>
      </SafeAreaProvider>
    </Provider>
  );
}
