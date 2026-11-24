import { useLocalSearchParams } from 'expo-router';
import { Sanctuary } from '../../features/Sanctuary';
export default function HabitatRoute() {
  const {petId}=useLocalSearchParams<{petId:string}>();
  return <Sanctuary key={petId} petId={petId}/>;
}
