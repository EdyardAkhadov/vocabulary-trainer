import AsyncStorage from '@react-native-async-storage/async-storage';

export type CardControls = 'swipes-and-buttons' | 'buttons-only';

export const defaultCardControls: CardControls = 'swipes-and-buttons';
const storageKey = '@movanua/card-controls';

export async function readCardControls(): Promise<CardControls> {
  const value = await AsyncStorage.getItem(storageKey);
  return value === 'buttons-only' ? value : defaultCardControls;
}

export async function writeCardControls(value: CardControls): Promise<void> {
  await AsyncStorage.setItem(storageKey, value);
}
