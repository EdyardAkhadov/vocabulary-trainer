import { InterfaceLanguagePicker } from '../features/InterfaceLanguagePicker';
import { useAppLanguage } from '../i18n/language-context';
import { createURL } from 'expo-linking';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { validatePassword } from '../../../src/shared/utils/password';
import { getLegalContent, LEGAL_VERSION } from '../../../src/shared/legal/content';
import { useRef, useState } from 'react';
import {
  Image,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Action } from '../features/choice-test/TestControls';
import { translations } from '../i18n/translations';
import { supabase } from '../lib/supabase';

export default function SignInScreen() {
  const language = useAppLanguage(),
    t = translations[language];
  const [mode, setMode] = useState<'login' | 'register' | 'recover'>('login');
  const [nickname, setNickname] = useState(''),
    [confirm, setConfirm] = useState('');
  const [accepted, setAccepted] = useState(false),
    [document, setDocument] = useState<'terms' | 'privacy' | null>(null);
  const [notice, setNotice] = useState('');
  const register = mode === 'register',
    recover = mode === 'recover';
  function switchMode(next: typeof mode) {
    setMode(next);
    setError('');
    setNotice('');
    setPassword('');
    setConfirm('');
    setDocument(null);
    setAccepted(false);
  }
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const canSignIn = !!email.trim() && (recover || !!password);

  async function signIn() {
    if (lock.current || !canSignIn) return;
    lock.current = true;
    setError('');
    setSigningIn(true);
    try {
      const address = email.trim(),
        redirectTo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient && Platform.OS !== 'web'
          ? new URL('/--/auth-callback', Constants.experienceUrl).href
          : createURL('auth-callback');
      if (__DEV__ && (register || recover)) console.info('Supabase Redirect URL', redirectTo);
      if (register) {
        if (nickname.trim().length < 2) throw new Error(t.account.nicknameTooShort);
        if (!validatePassword(password).isValid) throw new Error(t.password.invalid);
        if (password !== confirm) throw new Error(t.validation.passwordsDoNotMatch);
        if (!accepted) throw new Error(t.auth.legalRequired);
        const { data, error } = await supabase.auth.signUp({
          email: address,
          password,
          options: {
            emailRedirectTo: redirectTo,
            data: {
              nickname: nickname.trim(),
              app_language: language,
              legal_accepted_at: new Date().toISOString(),
              terms_version: LEGAL_VERSION,
              privacy_version: LEGAL_VERSION,
            },
          },
        });
        if (error) throw error;
        if (!data.session) {
          switchMode('login');
          setNotice(t.auth.confirmationSent);
        }
      } else if (recover) {
        const { error } = await supabase.auth.resetPasswordForEmail(address, { redirectTo });
        if (error) throw error;
        switchMode('login');
        setNotice(t.recovery.emailSent);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: address, password });
        if (error) throw error;
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));
    } finally {
      lock.current = false;
      setSigningIn(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.safe}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <Image
            source={require('../../assets/logo.png')}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="MovaNua"
          />
          <InterfaceLanguagePicker />
          <View style={styles.card}>
            <Text accessibilityRole="header" style={styles.title}>
              {register
                ? t.auth.createAccount
                : recover
                  ? t.recovery.forgotTitle
                  : t.auth.welcomeBack}
            </Text>
            <Text style={styles.body}>
              {register
                ? t.auth.registerDescription
                : recover
                  ? t.recovery.forgotDescription
                  : t.auth.signInDescription}
            </Text>
            {!!notice && <Text accessibilityLiveRegion="polite">{notice}</Text>}
            {register && (
              <TextInput
                accessibilityLabel={t.auth.nickname}
                placeholder={t.auth.nickname}
                style={styles.input}
                value={nickname}
                onChangeText={setNickname}
              />
            )}
            <Text style={styles.label}>{t.auth.email}</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              textContentType="emailAddress"
              autoCapitalize="none"
              autoComplete="email"
              accessibilityLabel={t.auth.email}
            />
            {!recover && (
              <>
                <Text style={styles.label}>{t.auth.password}</Text>
                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  textContentType={register ? 'newPassword' : 'password'}
                  accessibilityLabel={t.auth.password}
                  onSubmitEditing={() => void signIn()}
                />
              </>
            )}
            {register && (
              <>
                <Text style={styles.body}>
                  {[
                    t.password.minimumLength,
                    t.password.lowercase,
                    t.password.uppercase,
                    t.password.number,
                  ].join(' · ')}
                </Text>
                <TextInput
                  accessibilityLabel={t.auth.confirmPassword}
                  placeholder={t.auth.confirmPassword}
                  style={styles.input}
                  value={confirm}
                  onChangeText={setConfirm}
                  secureTextEntry
                  textContentType="newPassword"
                />
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: accepted }}
                  onPress={() => setAccepted((v) => !v)}
                  style={{ paddingVertical: 12 }}
                >
                  <Text>
                    {accepted ? '☑' : '☐'} {t.auth.acceptLegalPrefix} {t.auth.termsOfService}{' '}
                    {t.auth.legalAnd} {t.auth.privacyPolicy}
                  </Text>
                </Pressable>
                {(['terms', 'privacy'] as const).map((key) => (
                  <Action
                    key={key}
                    label={getLegalContent(language)[key].title}
                    onPress={() => setDocument(document === key ? null : key)}
                  />
                ))}
                {document &&
                  getLegalContent(language)[document].sections.map(([title, body]) => (
                    <Text key={title}>
                      <Text style={styles.label}>
                        {title}
                        {'\n'}
                      </Text>
                      {body}
                    </Text>
                  ))}
              </>
            )}
            {!!error && (
              <Text accessibilityRole="alert" style={styles.error}>
                {error}
              </Text>
            )}
            <Action
              label={
                signingIn
                  ? t.common.loading
                  : register
                    ? t.auth.createAccount
                    : recover
                      ? t.recovery.sendLink
                      : t.auth.signIn
              }
              onPress={() => void signIn()}
              disabled={signingIn || !canSignIn}
              primary
            />
            {mode === 'login' ? (
              <>
                <Action
                  label={t.auth.createAccount}
                  disabled={signingIn}
                  onPress={() => switchMode('register')}
                />
                <Action
                  label={t.auth.forgotPassword}
                  disabled={signingIn}
                  onPress={() => switchMode('recover')}
                />
              </>
            ) : (
              <Action
                label={t.auth.goToSignIn}
                disabled={signingIn}
                onPress={() => switchMode('login')}
              />
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f9ff' },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    gap: 16,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  logo: { width: 138, height: 40, alignSelf: 'center' },
  card: { backgroundColor: '#fff', borderRadius: 22, padding: 22, gap: 12 },
  title: { color: '#152b46', fontSize: 24, fontWeight: '800' },
  body: { color: '#52657b', fontSize: 14 },
  label: { color: '#152b46', fontSize: 14, fontWeight: '600' },
  input: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e1e9f2',
    paddingHorizontal: 13,
    color: '#152b46',
    fontSize: 16,
  },
  error: { color: '#b42336', fontSize: 14 },
});
