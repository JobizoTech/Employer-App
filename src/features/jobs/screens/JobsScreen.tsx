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
import { useOpenJobsInfiniteQuery, type OpenJob } from '@/redux/apiSlices/jobApi';
import {
  AppHeader,
  AppText,
  Button,
  ComingSoon,
  EmptyState,
  ErrorBanner,
  Icon,
  TextField,
  TextLink,
  useToast,
} from '@/shared/components';
import { colors, radius, sizes, spacing, tabBarSpace } from '@/theme';
import { CancelJobSheet } from '../components/CancelJobSheet';
import { EditJobSheet } from '../components/EditJobSheet';
import { JobCard, type JobAction } from '../components/JobCard';
import { JobFilterSheet } from '../components/JobFilterSheet';

const TABS = ['Open', 'Accepted', 'Ongoing', 'Completed', 'Cancelled'] as const;
// Data older than this is fetched again when the screen is opened.
const STALE_AFTER = 30_000;
const NO_FILTERS = { search: '', branch: '' };

// The server does not allow edits closer to the start than this.
const EDIT_CUTOFF = 40 * 60 * 1000;

export function JobsScreen() {
  const navigation = useNavigation<ScreenProps<'Main'>['navigation']>();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Open');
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

  // The count on the tab ignores the search and filter.
  const all = useOpenJobsInfiniteQuery(NO_FILTERS);
  const loaded = all.data?.pages.flat().length;
  // The server gives no total, so "+" means there are more to load.
  const openCount = loaded === undefined ? '–' : `${loaded}${all.hasNextPage ? '+' : ''}`;

  return (
    <View style={styles.screen}>
      <AppHeader
        title="Jobs"
        subtitle={loaded === undefined ? undefined : `${openCount} open`}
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
                {name === 'Open' ? openCount : '–'}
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

      {tab !== 'Open' ? (
        <ComingSoon />
      ) : (
        <>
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
              accessibilityLabel="Filter"
              onPress={() => setFiltering(true)}
              style={styles.filter}
            >
              <Icon name="filter" size={20} />
            </Pressable>
          </View>
          {!!filters.branch && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Remove filter ${filters.branch}`}
              onPress={() => setFilters(current => ({ ...current, branch: '' }))}
              style={styles.tag}
            >
              <AppText size={12} color={colors.blue}>
                {filters.branch} ✕
              </AppText>
            </Pressable>
          )}
          <OpenJobList
            filters={filters}
            onClearFilters={() => {
              setText('');
              setFilters(NO_FILTERS);
            }}
          />
        </>
      )}

      {filtering && (
        <JobFilterSheet
          branch={filters.branch}
          onApply={branch => {
            setFilters(current => ({ ...current, branch }));
            setFiltering(false);
          }}
          onClose={() => setFiltering(false)}
        />
      )}
    </View>
  );
}

type ListProps = {
  filters: typeof NO_FILTERS;
  onClearFilters: () => void;
};

function OpenJobList({ filters, onClearFilters }: ListProps) {
  const navigation = useNavigation<ScreenProps<'Main'>['navigation']>();
  const { bottom } = useSafeAreaInsets();
  const toast = useToast();
  const [refreshing, setRefreshing] = useState(false);
  const list = useOpenJobsInfiniteQuery(filters);
  const { data, refetch, fulfilledTimeStamp, hasNextPage, isFetching } = list;

  // A job can move between pages while scrolling, so drop repeats.
  const jobs = useMemo(() => {
    const byId = new Map(data?.pages.flat().map(job => [job.id, job]));
    return [...byId.values()];
  }, [data]);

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

  // The job whose Cancel or Edit sheet is open.
  const [open, setOpen] = useState<{ action: 'cancel' | 'edit'; job: OpenJob }>();
  const closeSheet = useCallback(() => setOpen(undefined), []);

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
      } else {
        setOpen({ action, job });
      }
    },
    [navigation, toast],
  );
  const renderItem = useCallback(
    ({ item }: { item: OpenJob }) => <JobCard job={item} onAction={onAction} />,
    [onAction],
  );

  const filtered = !!(filters.search || filters.branch);

  const empty = () => {
    // Still loading the first page, including after a change of filter.
    if (list.isFetching && !list.currentData) {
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
    return filtered ? (
      <EmptyState
        art="search"
        title="No jobs match"
        text="Try another word or clear the filters."
        action={{ label: 'Clear filters', onPress: onClearFilters }}
      />
    ) : (
      <EmptyState
        art="bag"
        title="No open jobs"
        text="Post a job to start getting applications."
        action={{ label: 'Post a Job', onPress: () => navigation.navigate('PostJob') }}
      />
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
        data={list.currentData ? jobs : []}
        keyExtractor={job => job.id}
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
      {open?.action === 'cancel' && (
        <CancelJobSheet job={open.job} onClose={closeSheet} />
      )}
      {open?.action === 'edit' && <EditJobSheet job={open.job} onClose={closeSheet} />}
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
  tag: {
    alignSelf: 'flex-start',
    minHeight: 32,
    justifyContent: 'center',
    marginTop: spacing.sm,
    marginLeft: spacing.xl,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: colors.blueTint,
  },
  list: { gap: 12, paddingTop: 12, paddingHorizontal: spacing.xl },
  skeletons: { gap: 12 },
  skeleton: { height: 220, borderRadius: radius.button, backgroundColor: colors.soft },
});
