import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { errorMessage } from '@/features/auth/api/errors';
import type { ScreenProps } from '@/navigation/types';
import {
  useReviewShiftMutation,
  useShiftLogsInfiniteQuery,
  type ShiftLog,
} from '@/redux/apiSlices/shiftLogApi';
import {
  AppHeader,
  AppText,
  BellButton,
  BottomSheet,
  Button,
  EmptyState,
  ErrorBanner,
  ProfileButton,
  TextLink,
  useToast,
} from '@/shared/components';
import { colors, radius, spacing, tabBarSpace } from '@/theme';
import { DisputeForm } from '../components/DisputeForm';
import { ShiftLogCard } from '../components/ShiftLogCard';
import { ShiftLogDetails } from '../components/ShiftLogDetails';
import { usePendingCount } from '../usePendingCount';

// Data older than this is fetched again when the screen is opened.
const STALE_AFTER = 30_000;

const FILTERS = [
  {
    label: 'All Status',
    approved: '',
    empty: {
      title: 'No shift logs yet',
      text: 'Logs appear after a professional checks in.',
    },
  },
  {
    label: 'Pending',
    approved: 'PENDING_APPROVAL',
    empty: {
      title: 'All caught up',
      text: 'No shift logs are waiting for your approval.',
    },
  },
  {
    label: 'Disputed',
    approved: 'DISPUTED',
    empty: { title: 'No disputed logs', text: 'Logs you dispute will show here.' },
  },
  {
    label: 'Approved',
    approved: 'APPROVED',
    empty: { title: 'No approved logs yet', text: 'Logs you approve will show here.' },
  },
];

export function ShiftLogsScreen() {
  const navigation = useNavigation<ScreenProps<'Main'>['navigation']>();
  const { bottom } = useSafeAreaInsets();
  const toast = useToast();
  const [filter, setFilter] = useState(FILTERS[0]);
  const list = useShiftLogsInfiniteQuery({ approved: filter.approved });
  // "currentData", so one filter's logs never show under another.
  const { currentData, refetch, fulfilledTimeStamp, hasNextPage, isFetching } = list;
  const pending = usePendingCount();
  const [refreshing, setRefreshing] = useState(false);
  // The one bottom sheet shows either the details or the dispute form.
  const [sheet, setSheet] = useState<{ log: ShiftLog; disputing: boolean }>();

  // A shift can move between pages while scrolling, so drop repeats.
  const logs = useMemo(
    () => [
      ...new Map((currentData?.pages.flat() ?? []).map(log => [log.id, log])).values(),
    ],
    [currentData],
  );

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

  const refresh = async () => {
    setRefreshing(true);
    const result = await refetch({ refetchCachedPages: false });
    setRefreshing(false);
    if (result.isError) {
      toast("Couldn't refresh. Showing the last loaded shift logs.", 'error');
    }
  };

  const loadMore = () => {
    if (hasNextPage && !isFetching && !list.isError) {
      list.fetchNextPage();
    }
  };

  const [review] = useReviewShiftMutation();
  // The ref stops a double tap; the state shows the spinner.
  const sending = useRef(new Set<string>());
  const [approving, setApproving] = useState<string[]>([]);

  const approve = useCallback(
    async (log: ShiftLog) => {
      if (sending.current.has(log.id)) {
        return;
      }
      sending.current.add(log.id);
      setApproving([...sending.current]);
      const result = await review({
        id: log.id,
        userId: log.userId,
        approved: 'APPROVED',
      });
      sending.current.delete(log.id);
      setApproving([...sending.current]);
      if (result.data?.success) {
        toast('Shift has been successfully approved.');
      } else {
        const reason =
          result.data?.message || (result.error ? errorMessage(result.error) : '');
        toast(`Couldn't approve the shift. ${reason}`.trim(), 'error');
      }
    },
    [review, toast],
  );

  const open = useCallback((log: ShiftLog) => setSheet({ log, disputing: false }), []);
  const dispute = useCallback((log: ShiftLog) => setSheet({ log, disputing: true }), []);
  const close = () => setSheet(undefined);

  const renderItem = useCallback(
    ({ item }: { item: ShiftLog }) => (
      <ShiftLogCard
        log={item}
        approving={approving.includes(item.id)}
        onOpen={open}
        onApprove={approve}
        onDispute={dispute}
      />
    ),
    [approving, open, approve, dispute],
  );

  const empty = () => {
    if (isFetching && !currentData) {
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
    return <EmptyState {...filter.empty} />;
  };

  const footer = () => {
    if (list.isFetchingNextPage) {
      return <ActivityIndicator color={colors.blue} />;
    }
    if (list.isFetchNextPageError) {
      return (
        <TextLink
          label="Couldn't load more shift logs. Tap to retry"
          onPress={() => list.fetchNextPage()}
        />
      );
    }
    return undefined;
  };

  return (
    <View style={styles.screen}>
      <AppHeader
        title="Shift Logs"
        subtitle={
          pending === undefined
            ? undefined
            : pending === ''
            ? 'Nothing pending'
            : `${pending} pending approval`
        }
        left={
          <ProfileButton
            onPress={() => navigation.navigate('Main', { screen: 'Profile' })}
          />
        }
        right={
          <BellButton
            onPress={() => navigation.navigate('ComingSoon', { title: 'Notifications' })}
          />
        }
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filters}
        contentContainerStyle={styles.chips}
      >
        {FILTERS.map(item => {
          const selected = item.label === filter.label;
          return (
            <Pressable
              key={item.label}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => setFilter(item)}
              style={[styles.chip, selected && styles.selected]}
            >
              <AppText
                size={13}
                weight="semibold"
                color={selected ? colors.onDark : colors.muted}
              >
                {item.label}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      <FlatList
        // Each filter starts at its own top.
        key={filter.label}
        data={logs}
        keyExtractor={log => log.id}
        renderItem={renderItem}
        ListEmptyComponent={empty()}
        ListFooterComponent={footer()}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        initialNumToRender={4}
        windowSize={7}
        contentContainerStyle={[styles.list, { paddingBottom: bottom + tabBarSpace }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      />

      {sheet && (
        <BottomSheet visible onClose={close}>
          {sheet.disputing ? (
            <DisputeForm log={sheet.log} onClose={close} />
          ) : (
            <ShiftLogDetails
              log={sheet.log}
              onApprove={() => {
                close();
                approve(sheet.log);
              }}
              onDispute={() => dispute(sheet.log)}
              onClose={close}
            />
          )}
        </BottomSheet>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  // Keeps its full height; the list below would squeeze it and cut the capsules.
  filters: { flexGrow: 0, flexShrink: 0 },
  chips: { gap: spacing.sm, paddingHorizontal: spacing.xl, paddingTop: 12 },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 999,
    backgroundColor: colors.surface,
  },
  selected: {
    borderColor: colors.navy,
    backgroundColor: colors.navy,
    experimental_backgroundImage: `linear-gradient(135deg, ${colors.navy}, ${colors.blue})`,
  },
  list: { gap: 12, paddingTop: 12, paddingHorizontal: spacing.xl },
  skeletons: { gap: 12 },
  skeleton: { height: 260, borderRadius: radius.card, backgroundColor: colors.soft },
});
