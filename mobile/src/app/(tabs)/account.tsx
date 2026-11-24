import { router, useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAppLanguage } from '../../i18n/language-context';
import { getTreeCopy } from '../../../../src/shared/i18n/knowledge-tree';
import { cardControlsTranslations } from '../../i18n/card-controls-translations';
import { translations } from '../../i18n/translations';
import { Action } from '../../features/choice-test/TestControls';
import { TestKeyboardLayout } from '../../features/choice-test/TestKeyboardLayout';
import { useSessionUser } from '../../lib/session';
import { supabase } from '../../lib/supabase';

import { ProfileProgress } from '../../features/ProfileProgress';

export default function AccountRoute() {
  const user = useSessionUser();
  const userId = user?.id;
  const focused = useIsFocused();
  const language = useAppLanguage();
  const t = translations[language];
  const [nickname, setNickname] = useState<string | null | undefined>(undefined);
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);

  useEffect(() => {
    if (!userId || !focused) return;
    let active = true;
    void (async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('nickname')
          .eq('user_id', userId)
          .maybeSingle();
        if (error) throw error;
        if (active && !locked.current) setNickname(data?.nickname ?? null);
      } catch {
        if (active && !locked.current) setError(t.errors.loadData);
      }
    })();
    return () => {
      active = false;
    };
  }, [focused, userId, revision, t.errors.loadData]);

  async function saveNickname() {
    if (locked.current || !userId || draft === null) return;
    const name = draft.trim();
    if (name.length < 2) {
      setError(t.account.nicknameTooShort);
      return;
    }
    locked.current = true;
    setBusy(true);
    setError('');
    try {
      const update = () =>
        supabase
          .from('profiles')
          .update({ nickname: name, updated_at: new Date().toISOString() })
          .eq('user_id', userId)
          .select('nickname')
          .maybeSingle();
      const existing = await update();
      if (existing.error) throw existing.error;
      if (!existing.data) {
        const { error } = await supabase
          .from('profiles')
          .insert({ user_id: userId, nickname: name, app_language: language });
        if (error?.code === '23505') {
          const retry = await update();
          if (retry.error || !retry.data) throw retry.error ?? error;
        } else if (error) throw error;
      }
      Keyboard.dismiss();
      setNickname(name);
      setDraft(null);
    } catch {
      setError(t.errors.saveProgress);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  async function signOut() {
    if (locked.current) return;
    locked.current = true;
    setError('');
    setBusy(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (error) {
      setError(error instanceof Error ? error.message : t.errors.loadData);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  const displayName = nickname?.trim() || t.account.profile;
  const avatarLetter = [
    ...(nickname?.trim() || user?.email || displayName),
  ][0]?.toLocaleUpperCase();

  return (
    <TestKeyboardLayout bottomInset={false}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>
          {t.account.profile}
        </Text>
        <View style={styles.card}>
          <View style={styles.identity}>
            <View accessible={false} style={styles.avatar}>
              <Text style={styles.initial}>{avatarLetter}</Text>
            </View>
            <View style={styles.details}>
              <Text style={styles.name}>{displayName}</Text>
              {!!user?.email && <Text style={styles.email}>{user.email}</Text>}
            </View>
          </View>
          {draft !== null ? (
            <>
              <TextInput
                accessibilityLabel={t.account.nickname}
                placeholder={t.account.nickname}
                style={styles.input}
                autoFocus
                value={draft}
                onChangeText={setDraft}
                editable={!busy}
                returnKeyType="done"
                onSubmitEditing={() => void saveNickname()}
              />
              <View style={styles.row}>
                <View style={styles.details}>
                  <Action
                    label={t.common.cancel}
                    disabled={busy}
                    onPress={() => {
                      Keyboard.dismiss();
                      setDraft(null);
                      setError('');
                    }}
                  />
                </View>
                <View style={styles.details}>
                  <Action
                    label={busy ? t.common.saving : t.common.save}
                    disabled={busy}
                    onPress={() => void saveNickname()}
                    primary
                  />
                </View>
              </View>
            </>
          ) : nickname !== undefined ? (
            <Action
              label={t.common.edit}
              disabled={busy}
              onPress={() => {
                setError('');
                setDraft(nickname ?? '');
              }}
            />
          ) : error ? (
            <Action
              label={t.test.tryAgain}
              onPress={() => {
                setError('');
                setRevision((value) => value + 1);
              }}
            />
          ) : (
            <ActivityIndicator color="#076cf6" accessibilityLabel={t.common.loading} />
          )}
        </View>
        {!!error && (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        )}
        {userId && <ProfileProgress key={userId} userId={userId} language={language} />}
        <Action
          label={getTreeCopy(language).title}
          onPress={() => router.push('/knowledge-tree')}
        />
        <Action
          label={cardControlsTranslations[language].settings}
          disabled={busy}
          onPress={() => router.push('/settings')}
        />
        <Action label={t.common.logout} disabled={busy} onPress={() => void signOut()} />
      </ScrollView>
    </TestKeyboardLayout>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 640, alignSelf: 'center', padding: 18, gap: 14 },
  title: { color: '#152b46', fontSize: 24, fontWeight: '800' },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 16, gap: 14 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#e8f3ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { color: '#076cf6', fontSize: 24, fontWeight: '800' },
  details: { flex: 1, gap: 4 },
  name: { color: '#152b46', fontSize: 19, fontWeight: '700' },
  email: { color: '#52657b', fontSize: 14 },
  input: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e1e9f2',
    paddingHorizontal: 13,
    color: '#152b46',
    fontSize: 16,
  },
  row: { flexDirection: 'row', gap: 8 },
  error: { color: '#b42336', fontSize: 14 },
});
