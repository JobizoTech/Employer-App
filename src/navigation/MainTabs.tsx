import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useDispatch } from 'react-redux';
import { SideMenu } from '@/features/profile/components/SideMenu';
import { MenuButton, MenuContext } from '@/features/profile/menu';
import { JobsScreen } from '@/features/jobs/screens/JobsScreen';
import { AppHeader, ComingSoon, Screen } from '@/shared/components';
import { ShiftLogsScreen } from '@/features/shiftLogs/screens/ShiftLogsScreen';
import { usePendingCount } from '@/features/shiftLogs/usePendingCount';
import { jobApi } from '@/redux/apiSlices/jobApi';
import { profileApi } from '@/redux/apiSlices/profileApi';
import { shiftLogApi } from '@/redux/apiSlices/shiftLogApi';
import { clearSession } from '@/shared/session';
import { TabBar } from './TabBar';
import type { ScreenProps, TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();

const renderTabBar = (props: BottomTabBarProps) => <TabBar {...props} />;

// Tabs that are not built yet show Coming Soon.
function DashboardTab() {
  return <PlaceholderTab title="Dashboard" />;
}

type PlaceholderProps = {
  title: string;
};

function PlaceholderTab({ title }: PlaceholderProps) {
  return (
    <Screen inTabs header={<AppHeader title={title} left={<MenuButton />} />}>
      <ComingSoon />
    </Screen>
  );
}

// "Post a Job" opens a full screen form and "Profile" opens the side menu, so
// these tabs never show a page of their own.
const NoScreen = () => null;

export function MainTabs({ navigation }: ScreenProps<'Main'>) {
  const pendingShifts = usePendingCount();
  const dispatch = useDispatch();
  const [menuOpen, setMenuOpen] = useState(false);
  const openMenu = () => setMenuOpen(true);

  const logOut = async () => {
    await clearSession();
    // The next user must not see this user's cached data.
    dispatch(jobApi.util.resetApiState());
    dispatch(shiftLogApi.util.resetApiState());
    dispatch(profileApi.util.resetApiState());
    navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
  };

  // Closed first, so the menu is not still open on the way back.
  const fromMenu = (go: () => void) => {
    setMenuOpen(false);
    go();
  };

  return (
    <MenuContext.Provider value={openMenu}>
      <View style={styles.fill}>
        <Tab.Navigator
          initialRouteName="Dashboard"
          backBehavior="initialRoute"
          tabBar={renderTabBar}
          screenOptions={{ headerShown: false }}
        >
          <Tab.Screen
            name="Profile"
            component={NoScreen}
            listeners={{
              tabPress: event => {
                event.preventDefault();
                openMenu();
              },
            }}
          />
          <Tab.Screen name="Jobs" component={JobsScreen} />
          <Tab.Screen name="Dashboard" component={DashboardTab} />
          <Tab.Screen
            name="PostJobTab"
            component={NoScreen}
            options={{ title: 'Post a Job' }}
            listeners={{
              tabPress: event => {
                event.preventDefault();
                navigation.navigate('PostJob');
              },
            }}
          />
          <Tab.Screen
            name="ShiftLogs"
            component={ShiftLogsScreen}
            options={{ title: 'Shift Logs', tabBarBadge: pendingShifts || undefined }}
          />
        </Tab.Navigator>
        {menuOpen && (
          <SideMenu
            onClose={() => setMenuOpen(false)}
            onProfile={() => fromMenu(() => navigation.navigate('ProfileSettings'))}
            onSoon={title => fromMenu(() => navigation.navigate('ComingSoon', { title }))}
            onLogout={logOut}
          />
        )}
      </View>
    </MenuContext.Provider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
