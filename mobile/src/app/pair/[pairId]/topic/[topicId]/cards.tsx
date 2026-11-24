import { useLocalSearchParams } from 'expo-router';
import CardsScreen from '../../../../../features/cards/CardsScreen';

export default function TopicCardsRoute() {
  const { pairId, topicId } = useLocalSearchParams<{ pairId: string; topicId: string }>();
  return <CardsScreen pairId={pairId} topicId={topicId} />;
}
