import { uuid } from 'expo';
import { router, useIsFocused } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getZooCopy } from '../../../src/shared/i18n/zoo';
import { getHabitatCopy } from '../../../src/shared/i18n/habitats';
import { getCareCopy } from '../../../src/shared/i18n/sanctuary-care';
import { getRewardsCopy } from '../../../src/shared/i18n/rewards';
import type { Furnishing, Zoo, ZooAction } from '../../../src/shared/sanctuary/model';
import { useAppLanguage } from '../i18n/language-context';
import { translations } from '../i18n/translations';
import { useSessionUser } from '../lib/session';
import { supabase } from '../lib/supabase';
import { Action } from './choice-test/TestControls';
import { TestKeyboardLayout } from './choice-test/TestKeyboardLayout';
import { sanctuaryArt } from './sanctuary-art';

type Mutation =
  | ZooAction
  | { p_action: 'food'; p_pet: string; p_quantity: number }
  | { p_action: 'furnishing'; p_pet: string; p_item: Furnishing };
const costs = { house: 40, feeder: 25, toy: 15 };

export function Sanctuary({ petId }: { petId?: string }) {
  const user = useSessionUser();
  const language = useAppLanguage();
  const t = translations[language],
    copy = getZooCopy(language),
    habitat = getHabitatCopy(language),
    care = getCareCopy(language),
    rewards = getRewardsCopy(language);
  const focused = useIsFocused();
  const [data, setData] = useState<Zoo>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState('');
  const [name, setName] = useState('');
  const lock = useRef(false),
    sequence = useRef(0);
  const pending = useRef<{ key: string; id: string } | null>(null);
  const refresh = useCallback(async () => {
    const id = ++sequence.current;
    const result = await supabase.rpc('get_zoo');
    if (id !== sequence.current) return;
    if (result.error) throw result.error;
    setData(result.data as Zoo);
  }, []);
  const invalidate = useCallback(() => {
    sequence.current++;
  }, []);
  useEffect(() => {
    if (!focused || !user?.id) return;
    const update = () => {
      if (AppState.currentState === 'background' || lock.current) return;
      void refresh().catch(() => setError(t.errors.loadData));
    };
    update();
    const timer = setInterval(update, 60000);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') update();
    });
    return () => {
      invalidate();
      clearInterval(timer);
      sub.remove();
    };
  }, [focused, user?.id, refresh, invalidate, t.errors.loadData]);

  async function act(action: Mutation) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const key = JSON.stringify(action);
      if (pending.current?.key !== key) pending.current = { key, id: uuid.v4() };
      const p_request = pending.current.id;
      const result =
        action.p_action === 'food'
          ? await supabase.rpc('buy_zoo_food', {
              p_request,
              p_pet: action.p_pet,
              p_quantity: action.p_quantity,
            })
          : action.p_action === 'furnishing'
            ? await supabase.rpc('buy_zoo_furnishing', {
                p_request,
                p_pet: action.p_pet,
                p_item: action.p_item,
              })
            : await supabase.rpc('zoo_action', { p_request, ...action });
      if (result.error) throw result.error;
      await refresh();
      pending.current = null;
      setEditing('');
      setName('');
    } catch {
      setError(t.errors.saveProgress);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const date = (value: string) => new Date(value).toLocaleString(language);
  const pet = data?.pets.find((p) => p.id === petId);
  const nameProps = {
    name,
    setName,
    field: copy.name,
    cancel: t.common.cancel,
    busy,
    onCancel: () => setEditing(''),
  };
  return (
    <TestKeyboardLayout bottomInset={!!petId}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}>
        <View style={styles.row}>
          <Text accessibilityRole="header" style={styles.heading}>
            {pet ? habitat.habitats[pet.art] : copy.title}
          </Text>
          {data && (
            <Text accessibilityLabel={rewards.points + ' ' + data.balance} style={styles.coins}>
              🪙 {data.balance}
            </Text>
          )}
        </View>
        {!!error && (
          <View>
            <Text accessibilityRole="alert">{error}</Text>
            <Action
              label={t.test.tryAgain}
              disabled={busy}
              onPress={() => {
                setError('');
                void refresh().catch(() => setError(t.errors.loadData));
              }}
            />
          </View>
        )}
        {!data && !error && <ActivityIndicator accessibilityLabel={t.common.loading} />}
        {data && !petId && (
          <>
            <Text style={styles.title}>
              {copy.collection} · {data.pets.length}
            </Text>
            {!data.pets.length && <Text style={styles.detail}>{copy.empty}</Text>}
            {data.pets.map((p) => (
              <Pressable
                key={p.id}
                accessibilityRole="button"
                accessibilityLabel={habitat.visit + ' · ' + p.name}
                style={styles.card}
                onPress={() =>
                  router.push({ pathname: '/habitat/[petId]', params: { petId: p.id } })
                }
              >
                <Image source={sanctuaryArt[p.art][p.status]} style={styles.picture} />
                <Text style={styles.title}>{p.name}</Text>
                <Text style={styles.detail}>
                  {copy.animals[p.art]} · {copy[p.status]}
                </Text>
              </Pressable>
            ))}
            <Text style={styles.title}>{copy.market}</Text>
            {data.catalog.map((item) => {
              const owned = data.pets.find((p) => p.art === item.art);
              return (
                <View key={item.id} style={styles.card}>
                  <Image style={styles.picture} source={sanctuaryArt[item.art].happy} />
                  <Text style={styles.title}>{copy.animals[item.art]}</Text>
                  {item.ends_at && (
                    <Text style={styles.detail}>
                      {copy.month} · {copy.until} {date(item.ends_at)}
                    </Text>
                  )}
                  {owned ? (
                    <Action
                      label={habitat.visit + ' · ' + owned.name}
                      onPress={() =>
                        router.push({ pathname: '/habitat/[petId]', params: { petId: owned.id } })
                      }
                    />
                  ) : editing === item.id ? (
                    <NameForm
                      {...nameProps}
                      label={rewards.buy + ' · ' + item.price}
                      disabled={data.balance < item.price}
                      onSave={() =>
                        void act({ p_action: 'buy', p_species: item.id, p_name: name.trim() })
                      }
                    />
                  ) : (
                    <Action
                      label={rewards.buy + ' · 🪙 ' + item.price}
                      disabled={busy || data.balance < item.price}
                      onPress={() => {
                        setName('');
                        setEditing(item.id);
                      }}
                    />
                  )}
                </View>
              );
            })}
            <Text style={styles.detail}>{copy.rules}</Text>
          </>
        )}
        {data && petId && !pet && <Text>{habitat.missing}</Text>}
        {data && pet && (
          <>
            <View style={styles.card}>
              <Image style={styles.picture} source={sanctuaryArt[pet.art][pet.status]} />
              <Text style={styles.title}>{pet.name}</Text>
              <Text style={styles.detail}>
                {copy.animals[pet.art]} · {copy[pet.status]}
              </Text>
              {pet.status !== 'shelter' && (
                <Text>
                  {copy.until} {date(pet.status === 'hungry' ? pet.shelter_at : pet.fed_until)}
                </Text>
              )}
              <Action
                primary
                label={
                  pet.status === 'shelter'
                    ? copy.rescue + ' · 🪙 10'
                    : pet.food_stock
                      ? care.fromStock
                      : copy.feed + ' · 🪙 5'
                }
                disabled={
                  busy ||
                  pet.status === 'happy' ||
                  data.balance < (pet.status === 'shelter' ? 10 : pet.food_stock ? 0 : 5)
                }
                onPress={() =>
                  void act({
                    p_action: pet.status === 'shelter' ? 'rescue' : 'feed',
                    p_pet: pet.id,
                  })
                }
              />
              {editing === pet.id ? (
                <NameForm
                  {...nameProps}
                  label={t.common.save}
                  disabled={false}
                  onSave={() =>
                    void act({ p_action: 'rename', p_pet: pet.id, p_name: name.trim() })
                  }
                />
              ) : (
                <Action
                  label={copy.rename}
                  disabled={busy}
                  onPress={() => {
                    setName(pet.name);
                    setEditing(pet.id);
                  }}
                />
              )}
            </View>
            <View style={styles.card}>
              <Text style={styles.title}>
                {care.stock} · {pet.food_stock}/100
              </Text>
              {pet.status === 'shelter' ? (
                <Text>{care.shelterFirst}</Text>
              ) : (
                pet.furnishings?.includes('feeder') && (
                  <Text>
                    {pet.food_stock
                      ? care.foodUntil + ' ' + date(pet.food_until)
                      : care.feederEmpty}
                  </Text>
                )
              )}
              <View style={styles.row}>
                {[1, 3, 10].map((q) => (
                  <View key={q} style={styles.flex}>
                    <Action
                      label={'+' + q + ' · 🪙 ' + q * 5}
                      disabled={
                        busy ||
                        pet.status === 'shelter' ||
                        pet.food_stock + q > 100 ||
                        data.balance < q * 5
                      }
                      onPress={() => void act({ p_action: 'food', p_pet: pet.id, p_quantity: q })}
                    />
                  </View>
                ))}
              </View>
            </View>
            <Text style={styles.title}>{habitat.shop}</Text>
            {(['house', 'feeder', 'toy'] as const).map((item) => (
              <View key={item} style={styles.card}>
                <Text style={styles.title}>{habitat[item]}</Text>
                {item !== 'toy' && (
                  <Text style={styles.detail}>
                    {item === 'house' ? care.houseEffect : care.feederEffect}
                  </Text>
                )}
                <Action
                  label={
                    pet.furnishings?.includes(item)
                      ? habitat.owned
                      : rewards.buy + ' · 🪙 ' + costs[item]
                  }
                  disabled={
                    busy ||
                    pet.status === 'shelter' ||
                    pet.furnishings?.includes(item) ||
                    data.balance < costs[item]
                  }
                  onPress={() => void act({ p_action: 'furnishing', p_pet: pet.id, p_item: item })}
                />
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </TestKeyboardLayout>
  );
}
const styles = StyleSheet.create({
  page: { padding: 16, gap: 14, width: '100%', maxWidth: 600, alignSelf: 'center' },
  heading: { fontSize: 25, fontWeight: '800', color: '#163b32', flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  flex: { flex: 1 },
  coins: {
    backgroundColor: '#fff3cd',
    padding: 10,
    borderRadius: 20,
    fontWeight: '700',
    color: '#795723',
  },
  title: { fontSize: 18, fontWeight: '700', color: '#203d36' },
  detail: { color: '#53675f', lineHeight: 21 },
  picture: { width: '100%', aspectRatio: 320 / 210, height: undefined, borderRadius: 13 },
  card: { padding: 12, gap: 9, backgroundColor: 'white', borderRadius: 16 },
  section: { gap: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#cedbd5',
    borderRadius: 10,
    color: '#172d26',
    padding: 12,
    minHeight: 44,
  },
});

function NameForm({
  name,
  setName,
  field,
  label,
  cancel,
  busy,
  disabled,
  onSave,
  onCancel,
}: {
  name: string;
  setName: (s: string) => void;
  field: string;
  label: string;
  cancel: string;
  busy: boolean;
  disabled: boolean;
  onSave: () => void;
  onCancel: () => void;
}) {
  return (
    <View style={styles.section}>
      <TextInput
        accessibilityLabel={field}
        placeholder={field}
        value={name}
        onChangeText={setName}
        maxLength={32}
        editable={!busy}
        style={styles.input}
      />
      <Action primary label={label} disabled={busy || disabled || !name.trim()} onPress={onSave} />
      <Action label={cancel} disabled={busy} onPress={onCancel} />
    </View>
  );
}
