import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { errorMessage } from '@/features/auth/api/errors';
import type { ScreenProps } from '@/navigation/types';
import {
  useProfileQuery,
  useUpdatePhotoMutation,
  type Photo,
} from '@/redux/apiSlices/profileApi';
import {
  AppHeader,
  Button,
  ErrorBanner,
  FormField,
  Screen,
  TextField,
  TextLink,
  useToast,
} from '@/shared/components';
import { colors } from '@/theme';
import { Avatar } from '../components/Avatar';

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export function ProfileScreen({ navigation }: ScreenProps<'ProfileSettings'>) {
  const toast = useToast();
  const { data, error, isError, refetch } = useProfileQuery();
  const [updatePhoto, { isLoading }] = useUpdatePhotoMutation();
  // A picture that is chosen but not yet saved.
  const [picked, setPicked] = useState<Omit<Photo, 'userId'>>();

  const pick = async () => {
    // A smaller copy is plenty for a profile photo.
    const result = await launchImageLibrary({
      mediaType: 'photo',
      maxWidth: 1024,
      maxHeight: 1024,
      quality: 0.8,
    });
    if (result.errorCode) {
      toast('Could not open your photos.', 'error');
      return;
    }
    const asset = result.assets?.[0];
    if (!asset?.uri) {
      return;
    }
    const type = asset.type === 'image/jpg' ? 'image/jpeg' : asset.type;
    if (type !== 'image/jpeg' && type !== 'image/png') {
      toast('Choose a JPG or PNG photo.', 'error');
    } else if ((asset.fileSize ?? 0) > MAX_PHOTO_BYTES) {
      toast('Choose a photo under 5 MB.', 'error');
    } else {
      setPicked({ uri: asset.uri, mimeType: type });
    }
  };

  const save = async () => {
    if (!data || !picked) {
      return;
    }
    const result = await updatePhoto({ userId: data.id, ...picked });
    if (result.error) {
      toast(`Could not update photo. ${errorMessage(result.error)}`, 'error');
    } else {
      setPicked(undefined);
      toast('Profile photo uploaded successfully.');
    }
  };

  const fields = data && [
    ['Full Name', data.name],
    ['Official email-id', data.email],
    ['Phone', data.phone],
  ];

  return (
    <Screen header={<AppHeader title="Profile Settings" onBack={navigation.goBack} />}>
      {!data ? (
        isError ? (
          <>
            <ErrorBanner message={errorMessage(error)} />
            <Button variant="secondary" label="Retry" onPress={refetch} />
          </>
        ) : (
          <ActivityIndicator color={colors.blue} />
        )
      ) : (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change photo"
            disabled={isLoading}
            onPress={pick}
            style={styles.center}
          >
            <Avatar name={data.name} photo={picked?.uri ?? data.photo} size={96} />
          </Pressable>
          <TextLink
            label="Change photo"
            disabled={isLoading}
            onPress={pick}
            style={styles.center}
          />
          {/* The server has no way to change these. */}
          {fields?.map(([label, value]) => (
            <FormField key={label} label={label}>
              <TextField
                accessibilityLabel={label}
                value={value || '-'}
                editable={false}
                style={styles.locked}
              />
            </FormField>
          ))}
          <Button
            variant="navy"
            label="Save changes"
            disabled={!picked}
            loading={isLoading}
            onPress={save}
          />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignSelf: 'center' },
  locked: { color: colors.muted },
});
