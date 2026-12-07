import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { TextField } from '@/components/fields';
import { AppText, Avatar, Button, GlassCard, Screen, Segmented } from '@/components/ui';
import { useT } from '@/i18n';
import { pickAvatar } from '@/services/files';
import { useStore } from '@/store';

export default function Onboarding() {
  const t = useT();
  const { settings, saveProfile, saveSettings } = useStore();
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<string | null>(null);

  const choosePhoto = async () => {
    try {
      setAvatar((await pickAvatar()) ?? avatar);
    } catch {
      Alert.alert(t.common.error);
    }
  };

  return (
    <Screen kind="stack">
      <View style={styles.body}>
        <View style={styles.texts}>
          <AppText variant="title" style={styles.center}>
            {t.onboarding.title}
          </AppText>
          <AppText muted style={styles.center}>
            {t.onboarding.subtitle}
          </AppText>
        </View>
        <GlassCard style={styles.card}>
          <Pressable onPress={choosePhoto} accessibilityRole="button" style={styles.photo}>
            <Avatar uri={avatar} name="" size={112} />
            <AppText variant="small" muted>
              {avatar ? t.profile.changePhoto : t.onboarding.photo}
            </AppText>
          </Pressable>
          <TextField
            label={t.onboarding.name}
            value={name}
            onChangeText={setName}
            maxLength={40}
            autoComplete="given-name"
          />
          <Button
            label={t.onboarding.start}
            disabled={!name.trim()}
            onPress={() => saveProfile({ name: name.trim(), avatar })}
          />
        </GlassCard>
        <Segmented
          value={settings.language}
          onChange={(language) => saveSettings({ language })}
          options={[
            { value: 'es', label: 'Español' },
            { value: 'en', label: 'English' },
          ]}
        />
        <AppText variant="small" muted style={styles.center}>
          {t.onboarding.private}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, justifyContent: 'center', gap: 24 },
  texts: { gap: 8 },
  center: { textAlign: 'center' },
  card: { gap: 20 },
  photo: { alignItems: 'center', gap: 10, alignSelf: 'center' },
});
