import { useLocalSearchParams } from 'expo-router';
import App from '../../../../App';

export default function TopicsScreen() {
  const { pairId, pairName, pairColor } = useLocalSearchParams<{ pairId: string; pairName?: string; pairColor?: string }>();
  return <App screen={{ kind: 'topics', pair: { id: pairId, name: pairName ?? '', color_key: Number(pairColor) || 0, source_language_id: null, target_language_id: null, source_language_custom: null, target_language_custom: null } }} />;
}
