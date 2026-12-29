import { useState } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ScreenProps } from '@/navigation/types';
import { AppText, Button, TextLink } from '@/shared/components';
import { colors } from '@/theme';

const photo = require('@/assets/images/welcome-photo.jpg');
const logo = require('@/assets/images/jobizo-logo.png');

const PHOTO = { width: 2100, height: 1518, focusX: 0.18 };

export function WelcomeScreen({ navigation }: ScreenProps<'Welcome'>) {
  const { bottom } = useSafeAreaInsets();
  const compact = useWindowDimensions().height < 700;

  return (
    <View style={styles.screen}>
      <HeroPhoto />
      <View style={[styles.intro, compact && styles.introCompact]}>
        <Image
          source={logo}
          accessibilityLabel="Jobizo"
          style={[styles.logo, compact && styles.logoCompact]}
        />
        <AppText
          size={compact ? 20 : 23}
          weight="bold"
          color="#3D57A5"
          style={styles.headline}
        >
          {'When Lives depend on you,\nYou Need a '}
          <AppText size={compact ? 20 : 23} weight="bold" color="#E63A22">
            Platform
          </AppText>
          {'\nThat Delivers'}
        </AppText>
        <AppText size={compact ? 12 : 13} style={styles.body}>
          Jobizo is India’s 1st AI-powered flexible healthcare hiring platform, helping
          employers hire verified doctors, nurses, and allied professionals — faster,
          smarter, and verified.
        </AppText>
      </View>
      <View style={[styles.actions, { paddingBottom: bottom + 12 }]}>
        <Button label="Log In" onPress={() => navigation.navigate('Login')} />
        <Button
          variant="secondary"
          label="Register as Employer"
          onPress={() => navigation.navigate('Register')}
        />
        <TextLink
          label="Need help?"
          color={colors.navy}
          style={styles.help}
          onPress={() => navigation.navigate('ComingSoon', { title: 'Help' })}
        />
      </View>
    </View>
  );
}

/** Cover-fit photo anchored at 18% from the left, fading into the text below. */
function HeroPhoto() {
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const scale = Math.max(frame.width / PHOTO.width, frame.height / PHOTO.height);
  const width = PHOTO.width * scale;
  const height = PHOTO.height * scale;

  return (
    <View
      style={styles.hero}
      onLayout={event => setFrame(event.nativeEvent.layout)}
      accessibilityLabel="Healthcare professional holding a stethoscope"
    >
      {scale > 0 && (
        <Image
          source={photo}
          style={[
            styles.photo,
            {
              width,
              height,
              left: (frame.width - width) * PHOTO.focusX,
              top: (frame.height - height) / 2,
            },
          ]}
        />
      )}
      <View style={styles.fade} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F6F1F2' },
  hero: { flex: 1, minHeight: 130, overflow: 'hidden', backgroundColor: '#F9E7E5' },
  photo: { position: 'absolute' },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 80,
    experimental_backgroundImage: 'linear-gradient(180deg, rgba(249,231,229,0), #F9E7E5)',
  },
  intro: {
    gap: 10,
    paddingTop: 6,
    paddingHorizontal: 22,
    paddingBottom: 10,
    experimental_backgroundImage: 'linear-gradient(180deg, #F9E7E5, #F6F1F2)',
  },
  introCompact: { gap: 7 },
  logo: { width: 170, height: 40, resizeMode: 'contain' },
  logoCompact: { width: 140, height: 33 },
  headline: { lineHeight: 29, letterSpacing: -0.3 },
  body: { lineHeight: 19.5 },
  actions: { gap: 10, paddingTop: 16, paddingHorizontal: 16 },
  help: { alignSelf: 'center' },
});
