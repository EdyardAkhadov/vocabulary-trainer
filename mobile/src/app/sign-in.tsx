import { InterfaceLanguagePicker } from '../features/InterfaceLanguagePicker';
import { useAppLanguage } from '../i18n/language-context';
import { useRef, useState } from 'react';
import {
  Image,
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
  const t = translations[useAppLanguage()];
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const canSignIn = !!email.trim() && !!password;

  async function signIn() {
    if (lock.current || !canSignIn) return;
    lock.current = true;
    setError('');
    setSigningIn(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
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
              {t.auth.welcomeBack}
            </Text>
            <Text style={styles.body}>{t.auth.signInDescription}</Text>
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
            <Text style={styles.label}>{t.auth.password}</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              textContentType="password"
              accessibilityLabel={t.auth.password}
              onSubmitEditing={() => void signIn()}
            />
            {!!error && (
              <Text accessibilityRole="alert" style={styles.error}>
                {error}
              </Text>
            )}
            <Action
              label={signingIn ? t.auth.signingIn : t.auth.signIn}
              onPress={() => void signIn()}
              disabled={signingIn || !canSignIn}
              primary
            />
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
