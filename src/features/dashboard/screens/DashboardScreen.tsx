import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeHeader } from '@/features/profile/menu';
import type { ScreenProps } from '@/navigation/types';
import { useDashboardStatsQuery } from '@/redux/apiSlices/dashboardApi';
import { usePostedJobsQuery } from '@/redux/apiSlices/jobApi';
import { useToast } from '@/shared/components';
import { colors, spacing, tabBarSpace } from '@/theme';
import { AnalyticsSection } from '../components/AnalyticsSection';
import { AttentionList } from '../components/AttentionList';
import { JobsOverview } from '../components/JobsOverview';
import { PreviousJobsSection } from '../components/PreviousJobsSection';
import { Section } from '../components/Section';
import { useAttention, type AttentionItem } from '../useAttention';
import { useRefreshOnFocus } from '../useRefreshOnFocus';
import type { Tab } from '@/features/jobs/useJobList';

export function DashboardScreen() {
  const navigation = useNavigation<ScreenProps<'Main'>['navigation']>();
  const { bottom } = useSafeAreaInsets();
  const toast = useToast();
  const [refreshing, setRefreshing] = useState(false);

  const stats = useDashboardStatsQuery();
  const postedJobs = usePostedJobsQuery();
  const attention = useAttention();

  const refreshAll = () =>
    Promise.all([stats.refetch(), postedJobs.refetch(), attention.refetch()]);

  const markRefreshed = useRefreshOnFocus(refreshAll);

  const pullToRefresh = async () => {
    setRefreshing(true);
    markRefreshed();
    const results = (await refreshAll()).flat();
    setRefreshing(false);
    if (results.some(result => result.isError)) {
      toast('Refresh failed. Showing last loaded data.', 'error');
    }
  };

  const goToJobs = (tab: Tab) =>
    navigation.navigate('Main', { screen: 'Jobs', params: { tab } });
  const postJob = () => navigation.navigate('PostJob');
  const repost = () => navigation.navigate('PostJob', { showPrevious: true });

  const openAttention = (target: AttentionItem['target']) => {
    if (target === 'jobs') {
      goToJobs('Open');
    } else if (target === 'shiftLogs') {
      navigation.navigate('Main', { screen: 'ShiftLogs' });
    } else {
      repost();
    }
  };

  return (
    <View style={styles.screen}>
      <HomeHeader />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottom + tabBarSpace }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={pullToRefresh} />
        }
      >
        <Section title="Jobs Overview">
          <JobsOverview
            stats={stats.data}
            error={stats.error}
            applicationsWaiting={attention.applicationsWaiting}
            onOpenJobs={goToJobs}
            onRetry={stats.refetch}
          />
        </Section>

        <Section title="Needs your attention">
          <AttentionList
            items={attention.items}
            isLoading={attention.isLoading}
            failed={attention.isError}
            onSelect={openAttention}
            onRetry={attention.refetch}
          />
        </Section>

        <Section title="Previously Posted Jobs">
          <PreviousJobsSection
            jobs={postedJobs.data}
            isLoading={postedJobs.isLoading}
            error={postedJobs.error}
            onOpen={repost}
            onPostJob={postJob}
            onRetry={postedJobs.refetch}
          />
        </Section>

        <Section title="Analytics">
          <AnalyticsSection
            stats={stats.data}
            error={stats.error}
            onRetry={stats.refetch}
          />
        </Section>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    gap: spacing.xxl,
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.xl,
  },
});
