import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius } from '@/theme';
import { AppText } from './AppText';

type ToastState = { message: string; tone: 'success' | 'error' };
type ShowToast = (message: string, tone?: ToastState['tone']) => void;

const ToastContext = createContext<ShowToast>(() => {});

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const { top } = useSafeAreaInsets();

  const show = useCallback<ShowToast>((message, tone = 'success') => {
    setToast({ message, tone });
  }, []);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timer = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && (
        <View
          pointerEvents="none"
          accessibilityRole="alert"
          style={[
            styles.toast,
            { top: top + 10 },
            toast.tone === 'error' ? styles.error : styles.success,
          ]}
        >
          <AppText size={13} weight="semibold" color={colors.onDark} center>
            {toast.message}
          </AppText>
        </View>
      )}
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: 12,
    right: 12,
    padding: 14,
    borderRadius: radius.button,
    boxShadow: '0 10px 26px rgba(0,0,0,0.28)',
  },
  success: { backgroundColor: colors.toastSuccess },
  error: { backgroundColor: colors.toastError },
});
