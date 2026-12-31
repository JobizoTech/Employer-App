import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { errorMessage } from '@/features/auth/api/errors';
import type { ScreenProps } from '@/navigation/types';
import {
  useApplicationsInfiniteQuery,
  useOpenJobsInfiniteQuery,
  type ApplicationType,
  type JobApplication,
  type OpenJob,
} from '@/redux/apiSlices/jobApi';
import {
  AppHeader,
  AppText,
  Button,
  EmptyState,
  ErrorBanner,
  Icon,
  TextField,
  TextLink,
  useToast,
} from '@/shared/components';
import { colors, radius, sizes, spacing, tabBarSpace } from '@/theme';
import { CancelJobSheet, type CancelTarget } from '../components/CancelJobSheet';
import { EditJobSheet } from '../components/EditJobSheet';
import { JobCard, type JobAction } from '../components/JobCard';
import { CAMP_LABELS, JobFilterSheet, SORT_LABELS } from '../components/JobFilterSheet';
import { JobSummarySheet } from '../components/JobSummarySheet';
import { ProfessionalCard } from '../components/ProfessionalCard';
import {
  arrangeRows,
  NO_FILTERS,
  TABS,
  TYPES,
  useJobList,
  type JobFilters,
  type JobRow,
  type Tab,
} from '../useJobList';

// What each tab says when it has nothing.
const EMPTY: Record<Exclude<Tab, 'Open'>, { title: string; text: string }> = {
  Accepted: {
    title: 'No accepted jobs',
    text: 'Professionals who accept your offer appear here.',
  },
  Ongoing: { title: 'Nothing in progress', text: 'Shifts happening now appear here.' },
  Completed: { title: 'No completed jobs', text: 'Finished jobs appear here.' },
  Cancelled: { title: 'No cancelled jobs', text: 'Cancelled jobs appear here.' },
};
// Data older than this is fetched again when the screen is opened.
const STALE_AFTER = 30_000;
// Sorting and the camp duty filter look at loaded jobs only, so they load more
// pages, up to this many.
const MAX_AUTO_PAGES = 10;

// The server does not allow edits closer to the start than this.
const EDIT_CUTOFF = 40 * 60 * 1000;

export function JobsScreen() {
  const navigation = useNavigation<ScreenProps<'Main'>['navigation']>();
  const [tab, setTab] = useState<Tab>('Open');
  const [text, setText] = useState('');
  const [filters, setFilters] = useState(NO_FILTERS);
  const [filtering, setFiltering] = useState(false);

  // Search once the user pauses, not on every letter.
  useEffect(() => {
    const timer = setTimeout(
      () => setFilters(current => ({ ...current, search: text.trim() })),
      400,
    );
    return () => clearTimeout(timer);
  }, [text]);

  const counts = useTabCounts();

  // Each choice from the filter sheet, shown as a tag that removes it.
  const tags = [
    filters.branch && { label: filters.branch, clear: { branch: '' } },
    filters.camp && {
      label: `Camp duty: ${CAMP_LABELS[filters.camp]}`,
      clear: { camp: '' as const },
    },
    filters.sort === 'apps' && {
      label: SORT_LABELS.apps,
      clear: { sort: 'date' as const },
    },
  ].filter(tag => !!tag);

  return (
    <View style={styles.screen}>
      <AppHeader
        title="Jobs"
        subtitle={counts.Open === '–' ? undefined : `${counts.Open} open`}
        left={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Profile"
            onPress={() => navigation.navigate('Main', { screen: 'Profile' })}
            style={styles.avatar}
          >
            <Icon name="profile" size={22} color={colors.navy} />
          </Pressable>
        }
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            onPress={() => navigation.navigate('ComingSoon', { title: 'Notifications' })}
            style={styles.bell}
          >
            <Icon name="bell" color={colors.onDark} />
          </Pressable>
        }
      />

      <View style={styles.tabs}>
        {TABS.map(name => {
          const active = name === tab;
          const color = active ? colors.blue : undefined;
          return (
            <Pressable
              key={name}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => setTab(name)}
              style={[styles.tab, active && styles.activeTab]}
            >
              <AppText size={17} weight="bold" color={color}>
                {counts[name]}
              </AppText>
              <AppText
                size={11}
                weight={active ? 'bold' : 'regular'}
                color={color ?? colors.muted}
                numberOfLines={1}
              >
                {name}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.tools}>
        <View style={styles.search}>
          <TextField
            accessibilityLabel="Search jobs"
            placeholder="Search job, specialization, branch"
            value={text}
            onChangeText={setText}
            autoCorrect={false}
            returnKeyType="search"
            maxLength={50}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Filter and sort, ${tags.length} applied`}
          onPress={() => setFiltering(true)}
          style={styles.filter}
        >
          <Icon name="filter" size={20} />
          {tags.length > 0 && (
            <View style={styles.badge}>
              <AppText size={11} weight="bold" color={colors.onDark}>
                {tags.length}
              </AppText>
            </View>
          )}
        </Pressable>
      </View>
      {tags.length > 0 && (
        <View style={styles.tags}>
          {tags.map(tag => (
            <Pressable
              key={tag.label}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${tag.label}`}
              onPress={() => setFilters(current => ({ ...current, ...tag.clear }))}
              style={styles.tag}
            >
              <AppText size={12} color={colors.blue}>
                {tag.label} ✕
              </AppText>
            </Pressable>
          ))}
        </View>
      )}
      <JobList
        // Each tab starts at its own top.
        key={tab}
        tab={tab}
        filters={filters}
        onCancelled={() => setTab('Cancelled')}
        onClearFilters={() => {
          setText('');
          setFilters(NO_FILTERS);
        }}
      />

      {filtering && (
        <JobFilterSheet
          tab={tab}
          filters={filters}
          onApply={next => {
            setFilters(next);
            setFiltering(false);
          }}
          onClose={() => setFiltering(false)}
        />
      )}
    </View>
  );
}

// The server gives no totals, so this counts what is loaded. "+" means there
// are more. Search and filter do not change the counts.
function useTabCounts(): Record<Tab, string> {
  const count = (list: { data?: { pages: unknown[][] }; hasNextPage: boolean }) =>
    list.data ? `${list.data.pages.flat().length}${list.hasNextPage ? '+' : ''}` : '–';
  const useCount = (type: ApplicationType) =>
    count(useApplicationsInfiniteQuery({ search: '', branch: '', type }));

  return {
    Open: count(useOpenJobsInfiniteQuery({ search: '', branch: '' })),
    Accepted: useCount(TYPES.Accepted),
    Ongoing: useCount(TYPES.Ongoing),
    Completed: useCount(TYPES.Completed),
    Cancelled: useCount(TYPES.Cancelled),
  };
}

type ListProps = {
  tab: Tab;
  filters: JobFilters;
  onClearFilters: () => void;
  /** A professional was cancelled, so show where they went. */
  onCancelled: () => void;
};

function JobList({ tab, filters, onClearFilters, onCancelled }: ListProps) {
  const navigation = useNavigation<ScreenProps<'Main'>['navigation']>();
  const { bottom } = useSafeAreaInsets();
  const toast = useToast();
  const [refreshing, setRefreshing] = useState(false);
  const list = useJobList(tab, filters);
  const { data, refetch, fulfilledTimeStamp, hasNextPage, isFetching } = list;

  const rows = useMemo(() => arrangeRows(data?.pages ?? [], filters), [data, filters]);

  const arranging = filters.sort !== 'date' || !!filters.camp;
  const pages = list.currentData?.pages.length;
  const loadingAll =
    arranging && !!pages && pages < MAX_AUTO_PAGES && hasNextPage && !list.isError;
  const { fetchNextPage } = list;
  useEffect(() => {
    if (loadingAll && !isFetching) {
      fetchNextPage();
    }
    // "pages" asks for the next one even if a page arrived too fast for
    // "isFetching" to be seen changing.
  }, [loadingAll, isFetching, pages, fetchNextPage]);

  const loadedAt = useRef(fulfilledTimeStamp);
  useEffect(() => {
    loadedAt.current = fulfilledTimeStamp;
  }, [fulfilledTimeStamp]);

  useFocusEffect(
    useCallback(() => {
      if (loadedAt.current && Date.now() - loadedAt.current > STALE_AFTER) {
        refetch({ refetchCachedPages: false });
      }
    }, [refetch]),
  );

  // Pulling down starts again from the first page.
  const refresh = async () => {
    setRefreshing(true);
    const result = await refetch({ refetchCachedPages: false });
    setRefreshing(false);
    if (result.isError) {
      toast("Couldn't refresh. Showing the last loaded jobs.", 'error');
    }
  };

  const loadMore = () => {
    if (hasNextPage && !isFetching && !list.isError) {
      list.fetchNextPage();
    }
  };

  // What the open sheet is about.
  const [cancelling, setCancelling] = useState<CancelTarget>();
  const [editing, setEditing] = useState<OpenJob>();
  const [viewing, setViewing] = useState<JobApplication>();

  const onAction = useCallback(
    (action: JobAction, job: OpenJob) => {
      if (action === 'applications') {
        navigation.navigate('ComingSoon', { title: 'Applications' });
      } else if (
        action === 'edit' &&
        job.start !== null &&
        job.start - Date.now() < EDIT_CUTOFF
      ) {
        toast('Job cannot be edited 40 minutes before start time.', 'error');
      } else if (action === 'edit') {
        setEditing(job);
      } else {
        setCancelling({ job });
      }
    },
    [navigation, toast],
  );
  const onSoon = useCallback(
    (title: string) => navigation.navigate('ComingSoon', { title }),
    [navigation],
  );
  const onCancel = useCallback(
    (application: JobApplication) =>
      setCancelling({
        application,
        kind: tab === 'Ongoing' ? 'Ongoing' : 'Accepted',
      }),
    [tab],
  );

  const renderItem = useCallback(
    ({ item }: { item: JobRow }) =>
      // Only the Open tab has whole jobs; the others have professionals.
      'hours' in item ? (
        <JobCard job={item} onAction={onAction} />
      ) : (
        <ProfessionalCard
          item={item}
          status={TYPES[tab as Exclude<Tab, 'Open'>]}
          onCancel={onCancel}
          onView={setViewing}
          onSoon={onSoon}
        />
      ),
    [tab, onAction, onCancel, onSoon],
  );

  const filtered = !!(filters.search || filters.branch || filters.camp);

  const empty = () => {
    // Still loading the first page, including after a change of filter.
    if ((list.isFetching && !list.currentData) || loadingAll) {
      return (
        <View style={styles.skeletons}>
          {[0, 1, 2].map(key => (
            <View key={key} style={styles.skeleton} />
          ))}
        </View>
      );
    }
    if (list.isError) {
      return (
        <>
          <ErrorBanner message={errorMessage(list.error)} />
          <Button variant="secondary" label="Retry" onPress={refetch} />
        </>
      );
    }
    if (filtered) {
      return (
        <EmptyState
          art="search"
          title="No jobs match"
          text="Try another word or clear the filters."
          action={{ label: 'Clear filters', onPress: onClearFilters }}
        />
      );
    }
    return tab === 'Open' ? (
      <EmptyState
        art="bag"
        title="No open jobs"
        text="Post a job to start getting applications."
        action={{ label: 'Post a Job', onPress: () => navigation.navigate('PostJob') }}
      />
    ) : (
      <EmptyState art={tab === 'Ongoing' ? 'clock' : 'bag'} {...EMPTY[tab]} />
    );
  };

  const footer = () => {
    if (list.isFetchingNextPage) {
      return <ActivityIndicator color={colors.blue} />;
    }
    if (list.isFetchNextPageError) {
      return (
        <TextLink
          label="Couldn't load more jobs. Tap to retry"
          onPress={() => list.fetchNextPage()}
        />
      );
    }
    return undefined;
  };

  return (
    <>
      <FlatList
        // Never show one filter's jobs under another.
        data={list.currentData ? rows : []}
        keyExtractor={row => row.id}
        renderItem={renderItem}
        ListEmptyComponent={empty()}
        ListFooterComponent={footer()}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        initialNumToRender={5}
        windowSize={7}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[styles.list, { paddingBottom: bottom + tabBarSpace }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      />
      {cancelling && (
        <CancelJobSheet
          target={cancelling}
          onClose={() => setCancelling(undefined)}
          onCancelled={onCancelled}
        />
      )}
      {editing && <EditJobSheet job={editing} onClose={() => setEditing(undefined)} />}
      {viewing && tab !== 'Open' && (
        <JobSummarySheet
          item={viewing}
          status={TYPES[tab]}
          onSoon={title => {
            // The sheet would stay on top of the next screen.
            setViewing(undefined);
            onSoon(title);
          }}
          onClose={() => setViewing(undefined)}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  avatar: {
    width: sizes.touch,
    height: sizes.touch,
    borderRadius: sizes.touch / 2,
    borderWidth: 2,
    borderColor: colors.good,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  bell: {
    width: sizes.touch,
    height: sizes.touch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: spacing.xl,
    marginTop: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  tab: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    paddingBottom: 6,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  activeTab: { borderBottomColor: colors.blue },
  tools: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingTop: 12,
  },
  search: { flex: 1 },
  filter: {
    width: sizes.control,
    height: sizes.control,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.button,
    backgroundColor: colors.surface,
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  tag: {
    minHeight: 32,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: colors.blueTint,
  },
  list: { gap: 12, paddingTop: 12, paddingHorizontal: spacing.xl },
  skeletons: { gap: 12 },
  skeleton: { height: 220, borderRadius: radius.button, backgroundColor: colors.soft },
});
