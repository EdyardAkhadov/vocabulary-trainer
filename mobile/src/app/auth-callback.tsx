import { translations as webTranslations } from '../../../src/shared/i18n/translations';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { validatePassword } from '../../../src/shared/utils/password';
import { Action } from '../features/choice-test/TestControls';
import { useAppLanguage } from '../i18n/language-context';
import { translations } from '../i18n/translations';
import { supabase } from '../lib/supabase';
import { useSessionUser } from '../lib/session';

export default function CallbackRoute() {
  const { code, sb_flow_id } = useLocalSearchParams<{ code?: string; sb_flow_id?: string }>();
  return <Callback key={JSON.stringify([code, sb_flow_id])} code={code} flowId={sb_flow_id} />;
}
function Callback({ code, flowId }: { code?: string; flowId?: string }) {
  const language = useAppLanguage();
  const t = translations[language],
    user = useSessionUser();
  const exchange = useRef<ReturnType<typeof supabase.auth.exchangeCodeForSession> | null>(null);
  const [state, setState] = useState<'loading' | 'invalid' | 'reset' | 'confirmed'>(
    typeof code === 'string' && code ? 'loading' : 'invalid',
  );
  const [owner, setOwner] = useState(''),
    [password, setPassword] = useState(''),
    [confirm, setConfirm] = useState('');
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const lock = useRef(false);
  useEffect(() => {
    let live = true;
    if (typeof code !== 'string' || !code) {
      return;
    }
    exchange.current ??= supabase.auth.exchangeCodeForSession(
      code,
      typeof flowId === 'string' ? { flowId } : undefined,
    );
    void exchange.current
      .then(({ data, error }) => {
        if (!live) return;
        if (error || !data.user) {
          setState('invalid');
          return;
        }
        setOwner(data.user.id);
        setState(
          'redirectType' in data && data.redirectType === 'recovery' ? 'reset' : 'confirmed',
        );
      })
      .catch(() => {
        if (live) setState('invalid');
      });
    return () => {
      live = false;
    };
  }, [code, flowId]);
  useEffect(() => {
    if (state === 'confirmed' && user?.id === owner) router.replace('/');
  }, [state, user, owner]);
  async function save() {
    if (lock.current || state !== 'reset' || user?.id !== owner) return;
    if (!validatePassword(password).isValid) {
      setError(t.password.invalid);
      return;
    }
    if (confirm !== password) {
      setError(t.validation.passwordsDoNotMatch);
      return;
    }
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      router.replace('/');
    } catch (e) {
      setError(e instanceof Error ? e.message : t.recovery.changeError);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={s.safe} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.page}>
          {state === 'invalid' ? (
            <>
              <Text accessibilityRole="alert">
                {webTranslations[language].recovery.invalidLink}
              </Text>
              <Action
                label={user ? t.common.back : t.auth.goToSignIn}
                onPress={() => router.replace(user ? '/' : '/sign-in')}
              />
            </>
          ) : state === 'reset' ? (
            <>
              <Text accessibilityRole="header" style={s.title}>
                {t.recovery.resetTitle}
              </Text>
              <Text>
                {[
                  t.password.minimumLength,
                  t.password.lowercase,
                  t.password.uppercase,
                  t.password.number,
                ].join(' · ')}
              </Text>
              <TextInput
                style={s.input}
                accessibilityLabel={t.account.newPassword}
                placeholder={t.account.newPassword}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                textContentType="newPassword"
              />
              <TextInput
                style={s.input}
                accessibilityLabel={t.auth.confirmPassword}
                placeholder={t.auth.confirmPassword}
                value={confirm}
                onChangeText={setConfirm}
                secureTextEntry
                textContentType="newPassword"
              />
              {!!error && <Text accessibilityRole="alert">{error}</Text>}
              <Action
                primary
                label={busy ? t.recovery.changing : t.recovery.changePassword}
                disabled={busy || !password || !confirm || user?.id !== owner}
                onPress={() => void save()}
              />
            </>
          ) : (
            <Text>{t.common.loading}</Text>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f9ff' },
  page: { flexGrow: 1, justifyContent: 'center', padding: 22, gap: 14 },
  title: { fontSize: 24, color: '#152b46', fontWeight: '700' },
  input: { minHeight: 48, borderRadius: 12, backgroundColor: 'white', paddingHorizontal: 12 },
});
