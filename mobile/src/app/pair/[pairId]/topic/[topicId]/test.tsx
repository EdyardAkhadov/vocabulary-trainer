import { useLocalSearchParams } from 'expo-router';
import ChoiceTestScreen from '../../../../../features/choice-test/ChoiceTestScreen';

export default function TopicChoiceTestRoute() {
  const { pairId, topicId } = useLocalSearchParams<{ pairId: string; topicId: string }>();
  return <ChoiceTestScreen key={`${pairId}:${topicId}`} pairId={pairId} topicId={topicId} />;
}
