import { useEffect } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import Video from 'react-native-video';
import { colors } from '@/theme';

// The video is 3.6 seconds. If it never ends, the app opens anyway.
const GIVE_UP_AFTER = 6000;

type Props = { onDone: () => void };

/** The logo animation shown while the app opens. */
export function SplashVideo({ onDone }: Props) {
  useEffect(() => {
    const timer = setTimeout(onDone, GIVE_UP_AFTER);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <Video
        source={require('@/assets/splash.mp4')}
        style={StyleSheet.absoluteFill}
        // Fills the screen; the edges of the plain background are cut off.
        resizeMode="cover"
        // Leaves the user's music playing.
        muted
        disableFocus
        mixWithOthers="mix"
        onEnd={onDone}
        onError={onDone}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // The same blue as the phone's launch screen and the video's background.
  screen: { flex: 1, backgroundColor: colors.navy },
});
