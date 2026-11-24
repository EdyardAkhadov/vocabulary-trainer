import { useLocalSearchParams } from 'expo-router';
import App from '../../../../../App';

export default function WordsScreen() {
  const { pairId, pairName, pairColor, topicId, topicName } = useLocalSearchParams<{ pairId: string; pairName?: string; pairColor?: string; topicId: string; topicName?: string }>();
  return <App screen={{ kind: 'words', pair: { id: pairId, name: pairName ?? '', color_key: Number(pairColor) || 0, source_language_id: null, target_language_id: null, source_language_custom: null, target_language_custom: null }, topic: { id: topicId, name: topicName ?? '', color_key: null } }} />;
}
