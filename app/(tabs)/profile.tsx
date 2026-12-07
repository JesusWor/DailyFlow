import Constants from 'expo-constants';
import { useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Switch, View } from 'react-native';
import { Field, TextField } from '@/components/fields';
import { AppText, Avatar, Button, GlassCard, Row, Screen, Segmented } from '@/components/ui';
import { fill, formatDate, useLanguage, useT } from '@/i18n';
import { exportBackup, pickAvatar, pickBackup } from '@/services/files';
import { requestPermission } from '@/services/notifications';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

export default function Profile() {
  const theme = useTheme();
  const t = useT();
  const language = useLanguage();
  const { profile, settings, saveProfile, saveSettings, restore } = useStore();
  const [draft, setDraft] = useState<string | null>(null);
  if (!profile) return null;

  const attempt = async (action: () => Promise<void>) => {
    try {
      await action();
    } catch (error) {
      console.warn(error);
      Alert.alert(t.common.error);
    }
  };

  const changePhoto = () =>
    attempt(async () => {
      const avatar = await pickAvatar();
      if (avatar) saveProfile({ ...profile, avatar });
    });

  const commitName = () => {
    const name = draft?.trim();
    if (name) saveProfile({ ...profile, name });
    setDraft(null);
  };

  const toggleNotifications = (on: boolean) =>
    attempt(async () => {
      if (on && !(await requestPermission())) {
        Alert.alert(t.profile.denied, undefined, [
          { text: t.common.cancel, style: 'cancel' },
          { text: t.profile.openSettings, onPress: () => void Linking.openSettings() },
        ]);
        return;
      }
      saveSettings({ notifications: on });
    });

  const importBackup = () =>
    attempt(async () => {
      const backup = await pickBackup();
      if (backup === undefined) return;
      if (backup === null) return Alert.alert(t.profile.invalid);
      const text = fill(t.profile.importText, {
        date: formatDate(new Date(backup.exportedAt), language, { dateStyle: 'medium' }),
        n: backup.data.activities.filter((a) => !a.deletedAt).length,
      });
      Alert.alert(t.profile.importTitle, text, [
        { text: t.common.cancel, style: 'cancel' },
        {
          text: t.profile.replace,
          style: 'destructive',
          onPress: () =>
            attempt(async () => {
              restore(backup.data);
              Alert.alert(t.profile.imported);
            }),
        },
      ]);
    });

  return (
    <Screen kind="tabs">
      <AppText variant="title">{t.profile.title}</AppText>
      <GlassCard style={styles.person}>
        <Pressable
          onPress={changePhoto}
          accessibilityRole="button"
          accessibilityLabel={t.profile.changePhoto}
        >
          <Avatar uri={profile.avatar} name={profile.name} size={104} />
        </Pressable>
        <Row>
          <Button kind="secondary" label={t.profile.changePhoto} onPress={changePhoto} />
          {profile.avatar && (
            <Button
              kind="secondary"
              label={t.profile.removePhoto}
              onPress={() => saveProfile({ ...profile, avatar: null })}
            />
          )}
        </Row>
        <View style={styles.full}>
          <TextField
            label={t.profile.name}
            value={draft ?? profile.name}
            onChangeText={setDraft}
            onEndEditing={commitName}
            onBlur={commitName}
            returnKeyType="done"
            maxLength={40}
          />
        </View>
      </GlassCard>

      <GlassCard>
        <AppText variant="heading">{t.profile.appearance}</AppText>
        <Field label={t.profile.theme}>
          <Segmented
            value={settings.theme}
            onChange={(value) => saveSettings({ theme: value })}
            options={[
              { value: 'dark', label: t.profile.dark },
              { value: 'light', label: t.profile.light },
              { value: 'system', label: t.profile.system },
            ]}
          />
        </Field>
        <Field label={t.profile.language}>
          <Segmented
            value={settings.language}
            onChange={(value) => saveSettings({ language: value })}
            options={[
              { value: 'es', label: 'Español' },
              { value: 'en', label: 'English' },
            ]}
          />
        </Field>
      </GlassCard>

      <GlassCard>
        <Row>
          <AppText variant="heading" style={styles.flex}>
            {t.profile.notifications}
          </AppText>
          <Switch
            accessibilityLabel={t.profile.notifications}
            value={settings.notifications}
            onValueChange={toggleNotifications}
            trackColor={{ true: theme.primary }}
          />
        </Row>
        <AppText variant="small" muted>
          {t.profile.notificationsHint}
        </AppText>
      </GlassCard>

      <GlassCard>
        <AppText variant="heading">{t.profile.data}</AppText>
        <Button
          kind="secondary"
          icon="share-outline"
          label={t.profile.export}
          onPress={() => attempt(exportBackup)}
        />
        <Button
          kind="secondary"
          icon="download-outline"
          label={t.profile.import}
          onPress={importBackup}
        />
      </GlassCard>
      <AppText variant="small" muted style={styles.center}>
        {fill(t.profile.about, { v: Constants.expoConfig?.version ?? '' })}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  full: { alignSelf: 'stretch' },
  center: { textAlign: 'center' },
  person: { alignItems: 'center', gap: 16 },
});
