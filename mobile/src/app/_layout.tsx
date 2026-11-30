import { LanguageProvider } from '../i18n/language-context';
import { Stack } from 'expo-router';
import { ActivityIndicator, Image, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider, useSessionUser } from '../lib/session';
import { QuickAddButton } from '../features/QuickAddButton';

function AppStack() {
  const user = useSessionUser();
  if (user === undefined) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color="#076cf6" size="large" />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={({ route }) => ({
        headerShown: !!user && !['(tabs)', 'sign-in', 'add-word', 'auth-callback'].includes(route.name),
        headerTitleAlign: 'left',
        headerBackButtonDisplayMode: 'minimal',
        headerTintColor: '#076cf6',
        headerTitle: () => (
          <Image
            source={require('../../assets/logo.png')}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="MovaNua"
          />
        ),
        headerRight: () => {
          const params = route.params as { pairId?: unknown; topicId?: unknown } | undefined;
          return (
            <QuickAddButton
              compact
              pairId={typeof params?.pairId === 'string' ? params.pairId : undefined}
              topicId={typeof params?.topicId === 'string' ? params.topicId : undefined}
            />
          );
        },
        animation: 'fade',
        contentStyle: { backgroundColor: '#f5f9ff' },
      })}
    >
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="add-word" />
        <Stack.Screen name="knowledge-tree" />
        <Stack.Screen name="review" />
        <Stack.Screen name="catalog" />
        <Stack.Screen name="dictionary" />
        <Stack.Screen name="habitat/[petId]" />
        <Stack.Screen name="pair/[pairId]/index" />
        <Stack.Screen name="pair/[pairId]/test" />
        <Stack.Screen name="pair/[pairId]/topic/[topicId]" />
        <Stack.Screen name="pair/[pairId]/topic/[topicId]/cards" />
        <Stack.Screen name="pair/[pairId]/topic/[topicId]/test" />
        <Stack.Screen name="quick-practice/index" />
        <Stack.Screen name="quick-practice/session" />
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
      <Stack.Screen name="auth-callback" />
      <Stack.Screen name="settings" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <SessionProvider>
        <LanguageProvider><AppStack /></LanguageProvider>
      </SessionProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: 'center', backgroundColor: '#f5f9ff' },
  logo: { width: 108, height: 32 },
});

