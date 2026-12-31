import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { JobsScreen } from '@/features/jobs/screens/JobsScreen';
import { AppHeader, ComingSoon, Screen } from '@/shared/components';
import { ShiftLogsScreen } from '@/features/shiftLogs/screens/ShiftLogsScreen';
import { usePendingCount } from '@/features/shiftLogs/usePendingCount';
import { jobApi } from '@/redux/apiSlices/jobApi';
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

function ProfileTab() {
  const navigation = useNavigation<ScreenProps<'Main'>['navigation']>();

  const dispatch = useDispatch();

  const logOut = async () => {
    await clearSession();
    // The next user must not see this user's cached lists.
    dispatch(jobApi.util.resetApiState());
    dispatch(shiftLogApi.util.resetApiState());
    navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
  };

  return <PlaceholderTab title="Profile" actionLabel="Log out" onAction={logOut} />;
}

type PlaceholderProps = {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
};

function PlaceholderTab({ title, ...action }: PlaceholderProps) {
  return (
    <Screen inTabs header={<AppHeader title={title} />}>
      <ComingSoon {...action} />
    </Screen>
  );
}

// "Post a Job" opens the full screen form, so its tab never shows a page of its own.
const NoScreen = () => null;

export function MainTabs({ navigation }: ScreenProps<'Main'>) {
  const pendingShifts = usePendingCount();

  return (
    <Tab.Navigator
      initialRouteName="Dashboard"
      backBehavior="initialRoute"
      tabBar={renderTabBar}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Profile" component={ProfileTab} />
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
  );
}
