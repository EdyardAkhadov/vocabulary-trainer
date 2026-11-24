export type AnimalArt = 'panda' | 'tiger' | 'elephant' | 'red-panda' | 'fox' | 'penguin';
export type Furnishing = 'house' | 'feeder' | 'toy';
export type Pet = {
  id: string;
  species: string;
  art: AnimalArt;
  furnishings?: Furnishing[];
  food_stock: number;
  food_until: string;
  name: string;
  created_at: string;
  last_fed_at: string;
  fed_until: string;
  shelter_at: string;
  status: 'happy' | 'hungry' | 'shelter';
};
export type Zoo = {
  balance: number;
  pets: Pet[];
  catalog: { id: string; art: AnimalArt; price: number; ends_at: string | null }[];
  server_time: string;
};
export type ZooAction = {
  p_action: 'buy' | 'feed' | 'rescue' | 'rename';
  p_pet?: string;
  p_species?: string;
  p_name?: string;
};
