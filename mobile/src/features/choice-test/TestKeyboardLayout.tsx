import { useContext, useEffect, useState, type ReactNode } from 'react';
import { HeaderHeightContext } from 'expo-router/react-navigation';
import { Keyboard, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function TestKeyboardLayout({
  children,
  bottomInset = true,
}: {
  children: ReactNode;
  bottomInset?: boolean;
}) {
  const headerHeight = useContext(HeaderHeightContext) ?? 0;
  const [keyboardVisible, setKeyboardVisible] = useState(() => Keyboard.isVisible());

  useEffect(() => {
    const show = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setKeyboardVisible(true),
    );
    const hide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardVisible(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return (
    <KeyboardAvoidingView
      style={styles.safe}
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
    >
      <SafeAreaView
        style={styles.safe}
        edges={{
          top: headerHeight === 0 ? 'additive' : 'off',
          left: 'additive',
          right: 'additive',
          bottom: keyboardVisible || !bottomInset ? 'off' : 'additive',
        }}
      >
        {children}
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f9ff' },
});
