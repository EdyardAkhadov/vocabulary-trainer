import { useLocalSearchParams } from 'expo-router';
import ChoiceTestScreen from '../../../features/choice-test/ChoiceTestScreen';

export default function PairChoiceTestRoute() {
  const { pairId } = useLocalSearchParams<{ pairId: string }>();
  return <ChoiceTestScreen key={pairId} pairId={pairId} topicId={null} />;
}
