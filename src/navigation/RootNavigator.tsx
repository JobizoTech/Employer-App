import { useCallback, useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CompanyScreen } from '@/features/auth/screens/CompanyScreen';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';
import { OtpLoginScreen } from '@/features/auth/screens/OtpLoginScreen';
import { RegisterScreen } from '@/features/auth/screens/RegisterScreen';
import { SetPasswordScreen } from '@/features/auth/screens/SetPasswordScreen';
import { WelcomeScreen } from '@/features/auth/screens/WelcomeScreen';
import { ProfileScreen } from '@/features/profile/screens/ProfileScreen';
import { PostJobScreen } from '@/features/jobs/screens/PostJobScreen';
import { SplashVideo } from '@/shared/components';
import { ComingSoonScreen } from '@/shared/screens/ComingSoonScreen';
import { hasSession } from '@/shared/session';
import { MainTabs } from './MainTabs';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const SIGNED_IN_STATE = { routes: [{ name: 'Main' }] };

export function RootNavigator() {
  const [signedIn, setSignedIn] = useState<boolean>();

  const [splashDone, setSplashDone] = useState(false);
  const endSplash = useCallback(() => setSplashDone(true), []);

  // Checked while the splash video plays.
  useEffect(() => {
    hasSession().then(setSignedIn);
  }, []);

  if (!splashDone || signedIn === undefined) {
    return <SplashVideo onDone={endSplash} />;
  }

  return (
    <NavigationContainer initialState={signedIn ? SIGNED_IN_STATE : undefined}>
      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{ headerShown: false, statusBarStyle: 'light' }}
      >
        <Stack.Screen
          name="Welcome"
          component={WelcomeScreen}
          options={{ statusBarStyle: 'dark' }}
        />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="OtpLogin" component={OtpLoginScreen} />
        <Stack.Screen name="SetPassword" component={SetPasswordScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Company" component={CompanyScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="PostJob" component={PostJobScreen} />
        <Stack.Screen name="ProfileSettings" component={ProfileScreen} />
        <Stack.Screen name="ComingSoon" component={ComingSoonScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
