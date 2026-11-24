import { Tabs } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { getHomeCopy } from '../../../../src/shared/i18n/home';
import { getZooCopy } from '../../../../src/shared/i18n/zoo';
import { QuickAddButton } from '../../features/QuickAddButton';
import { useAppLanguage } from '../../i18n/language-context';

const icons = {
  index: null,
  library: require('../../../assets/tabs/library.png'),
  account: require('../../../assets/tabs/profile.png'),
  sanctuary: require('../../../assets/tabs/sanctuary.png'),
};

export default function TabsLayout() {
  const language = useAppLanguage();
  const copy = getHomeCopy(language);
  return (
    <Tabs
      backBehavior="initialRoute"
      screenOptions={{ headerShown: false }}
      tabBar={({ state, descriptors, emitter, navigateToTab, insets }) => {
        const sideInset = Math.max(insets.left, insets.right, 6);
        const renderTab = (name: keyof typeof icons) => {
          const index = state.routes.findIndex((route) => route.name === name);
          const route = state.routes[index];
          if (!route) return null;
          const selected = state.index === index;
          const title = descriptors[route.key].options.title ?? name;
          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityLabel={title}
              accessibilityState={{ selected }}
              onPress={() => {
                const event = emitter.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!selected && !event.defaultPrevented) navigateToTab(route.key);
              }}
              onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
              style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
            >
              <View style={[styles.iconPlate, selected && styles.selectedPlate]}>
                {name === 'index' ? (
                  <Text
                    accessible={false}
                    style={[styles.homeIcon, selected && styles.selectedLabel]}
                  >
                    ⌂
                  </Text>
                ) : (
                  <Image
                    source={icons[name]}
                    style={[styles.icon, selected && styles.selectedIcon]}
                    accessible={false}
                  />
                )}
              </View>
              <Text numberOfLines={2} style={[styles.label, selected && styles.selectedLabel]}>
                {title}
              </Text>
            </Pressable>
          );
        };

        return (
          <View
            style={[styles.bar, { paddingBottom: insets.bottom + 4, paddingHorizontal: sideInset }]}
          >
            <View style={styles.side}>
              {renderTab('index')}
              {renderTab('library')}
            </View>
            <QuickAddButton />
            <View style={styles.side}>
              {renderTab('sanctuary')}
              {renderTab('account')}
            </View>
          </View>
        );
      }}
    >
      <Tabs.Screen name="index" options={{ title: copy.home }} />
      <Tabs.Screen name="library" options={{ title: copy.library }} />
      <Tabs.Screen name="account" options={{ title: copy.profile }} />
      <Tabs.Screen name="sanctuary" options={{ title: getZooCopy(language).title }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#dce5f3',
    paddingTop: 4,
    gap: 4,
  },
  side: { flex: 1, flexDirection: 'row', alignItems: 'stretch' },
  tab: { flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', gap: 2 },
  pressed: { opacity: 0.64 },
  iconPlate: {
    width: 40,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedPlate: { backgroundColor: '#e8f2ff' },
  icon: { width: 22, height: 22, tintColor: '#52657b' },
  homeIcon: { fontSize: 26, lineHeight: 28, color: '#52657b' },
  selectedIcon: { tintColor: '#075bbf' },
  label: { color: '#52657b', fontSize: 11, textAlign: 'center' },
  selectedLabel: { color: '#075bbf', fontWeight: '700' },
});
