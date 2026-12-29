import { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CompanyScreen } from '@/features/auth/screens/CompanyScreen';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';
import { OtpLoginScreen } from '@/features/auth/screens/OtpLoginScreen';
import { RegisterScreen } from '@/features/auth/screens/RegisterScreen';
import { SetPasswordScreen } from '@/features/auth/screens/SetPasswordScreen';
import { WelcomeScreen } from '@/features/auth/screens/WelcomeScreen';
import { ComingSoonScreen } from '@/shared/screens/ComingSoonScreen';
import { hasSession } from '@/shared/session';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const SIGNED_IN_STATE = {
  routes: [{ name: 'ComingSoon', params: { title: 'Dashboard', signedIn: true } }],
};

export function RootNavigator() {
  const [signedIn, setSignedIn] = useState<boolean>();

  useEffect(() => {
    hasSession().then(setSignedIn);
  }, []);

  if (signedIn === undefined) {
    return null;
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
        <Stack.Screen name="ComingSoon" component={ComingSoonScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
