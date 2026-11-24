import { Redirect, useLocalSearchParams } from 'expo-router';
import ChoiceTestScreen from '../../features/choice-test/ChoiceTestScreen';

export default function QuickPracticeSessionRoute() {
  const { pairId, topicId } = useLocalSearchParams<{ pairId?: string; topicId?: string }>();
  if (!pairId) return <Redirect href="/quick-practice" />;
  return (
    <ChoiceTestScreen
      key={`${pairId}:${topicId ?? ''}`}
      pairId={pairId}
      topicId={topicId ?? null}
      quick
    />
  );
}
