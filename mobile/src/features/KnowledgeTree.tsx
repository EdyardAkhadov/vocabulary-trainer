import { useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';
import { occupiedBranches, onBranch, skeleton } from '../../../src/shared/knowledge-tree/geometry';
import { indexLeaves, visibleLeaves, type Leaf } from '../../../src/shared/knowledge-tree/model';

const height = 340;
const overview = { x: 500, y: 475, zoom: 1 };
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max));
type Camera = typeof overview;
type Contact = { x: number; y: number; span: number; count: number };

function contact(e: GestureResponderEvent): Contact {
  const [a, b] = e.nativeEvent.touches;
  if (!a) return { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY, span: 0, count: 0 };
  if (!b) return { x: a.locationX, y: a.locationY, span: 0, count: 1 };
  return {
    x: (a.locationX + b.locationX) / 2,
    y: (a.locationY + b.locationY) / 2,
    span: Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY),
    count: 2,
  };
}

export function KnowledgeTree({
  leaves,
  onSelect,
  copy,
  selected,
  onGesture,
}: {
  leaves: Leaf[];
  onSelect: (leaf: Leaf) => void;
  selected?: string;
  copy: { zoomIn: string; zoomOut: string; reset: string; words: string; cancel: string };
  onGesture: (active: boolean) => void;
}) {
  const [width, setWidth] = useState(0);
  const [camera, setCamera] = useState(overview);
  const live = useRef(camera);
  const gesture = useRef<{ start: Contact; camera: Camera; moved: boolean } | null>(null);
  const [choices, setChoices] = useState<Leaf[]>([]);
  const base = Math.min(width / 1000, height / 940);
  const scale = base * camera.zoom;
  const left = width / 2 - camera.x * scale,
    top = height / 2 - camera.y * scale;
  function move(next: Camera) {
    live.current = {
      x: clamp(next.x, 0, 1000),
      y: clamp(next.y, 0, 1000),
      zoom: clamp(next.zoom, 1, 16),
    };
    if (live.current.zoom === 1) live.current = overview;
    setCamera(live.current);
  }
  const segments = useMemo(() => {
    const occupied = occupiedBranches(leaves);
    if (!occupied.size) occupied.set(0, 0.15);
    return [...occupied].flatMap(([id, end]) => {
      const branch = skeleton.branches[id],
        steps = id === 0 ? 15 : 6;
      return Array.from({ length: steps }, (_, i) => {
        const t = (end * i) / steps,
          a = onBranch(branch, t),
          b = onBranch(branch, (end * (i + 1)) / steps);
        return {
          x: (a.x + b.x) / 2,
          y: (a.y + b.y) / 2,
          length: Math.hypot(b.x - a.x, b.y - a.y),
          angle: Math.atan2(b.y - a.y, b.x - a.x),
          thickness: branch.width * (1 - t) ** 1.25 + branch.tipWidth,
        };
      });
    });
  }, [leaves]);
  const grid = useMemo(() => indexLeaves(leaves), [leaves]);
  const inView = useMemo(
    () =>
      scale
        ? visibleLeaves(
            grid,
            -left / scale - 85,
            -top / scale - 85,
            (width - left) / scale + 85,
            (height - top) / scale + 85,
          )
        : [],
    [grid, left, scale, top, width],
  );
  // At overview scale, several leaf centers can share the same few screen pixels.
  const drawn = useMemo(() => {
    const cells = new Map<string, Leaf>();
    for (const leaf of inView) {
      const cell = Math.floor((leaf.x * scale) / 8) + ',' + Math.floor((leaf.y * scale) / 8);
      if (!cells.has(cell) || leaf.key === selected) cells.set(cell, leaf);
    }
    return [...cells.values()];
  }, [inView, scale, selected]);
  function tap(x: number, y: number) {
    const hits = inView
      .map((leaf) => {
        const dx = x - left - leaf.x * scale,
          dy = y - top - leaf.y * scale;
        const cos = Math.cos(leaf.angle),
          sin = Math.sin(leaf.angle);
        const score = Math.hypot(
          (dx * cos + dy * sin) / ((leaf.length * scale) / 2 + 7),
          (dy * cos - dx * sin) / ((leaf.breadth * scale) / 2 + 7),
        );
        return { leaf, score };
      })
      .filter((hit) => hit.score <= 1)
      .sort((a, b) => a.score - b.score);
    if (hits.length === 1) onSelect(hits[0].leaf);
    if (hits.length > 1) setChoices(hits.map((hit) => hit.leaf));
  }
  function update(e: GestureResponderEvent) {
    const g = gesture.current,
      p = contact(e);
    if (!g || !p.count || !base) return;
    if (p.count !== g.start.count) {
      gesture.current = { start: p, camera: live.current, moved: true };
      return;
    }
    const dx = p.x - g.start.x,
      dy = p.y - g.start.y;
    if (p.count === 2 || Math.hypot(dx, dy) > 5) g.moved = true;
    if (!g.moved) return;
    const z = clamp(g.camera.zoom * (g.start.span ? p.span / g.start.span : 1), 1, 16);
    move({
      zoom: z,
      x:
        g.camera.x +
        (g.start.x - width / 2) / (base * g.camera.zoom) -
        (p.x - width / 2) / (base * z),
      y:
        g.camera.y +
        (g.start.y - height / 2) / (base * g.camera.zoom) -
        (p.y - height / 2) / (base * z),
    });
  }
  function finish() {
    gesture.current = null;
    onGesture(false);
  }
  return (
    <View>
      <View style={styles.canvas} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <View
            style={{
              position: 'absolute',
              backgroundColor: '#cedfcd',
              borderRadius: 100,
              left: left + 385 * scale,
              top: top + 847 * scale,
              width: 230 * scale,
              height: 25 * scale,
            }}
          />
          {segments.map((s, i) => {
            const x = left + s.x * scale,
              y = top + s.y * scale,
              w = s.length * scale,
              h = Math.max(1, s.thickness * scale);
            if (x + w < 0 || y + w < 0 || x - w > width || y - w > height) return null;
            return (
              <View
                key={i}
                style={{
                  position: 'absolute',
                  backgroundColor: '#896849',
                  left: x - w / 2 - h / 4,
                  top: y - h / 2,
                  width: w + h / 2,
                  height: h,
                  borderRadius: h,
                  transform: [{ rotate: s.angle + 'rad' }],
                }}
              />
            );
          })}
          {drawn.map((leaf) => {
            const w = leaf.length * scale;
            const h = leaf.breadth * scale * 1.25;
            const stem = leaf.stem * scale;
            const length = stem + w;
            const center = length / 2;
            const colors = [...new Set(leaf.topics.map((topic) => topic.color))];
            const stroke = Math.max(1, scale * 1.6);
            // Local x=0 is the attachment on the twig. Rotate blade and petiole together.
            return (
              <View
                key={leaf.key}
                style={{
                  position: 'absolute',
                  left: left + leaf.anchor.x * scale + Math.cos(leaf.angle) * center - center,
                  top: top + leaf.anchor.y * scale + Math.sin(leaf.angle) * center - h / 2,
                  width: length,
                  height: h,
                  transform: [{ rotate: leaf.angle + 'rad' }],
                }}
              >
                <View
                  style={{
                    position: 'absolute',
                    left: -stroke / 2,
                    top: (h - stroke) / 2,
                    width: stem + w * 0.12 + stroke / 2,
                    height: stroke,
                    borderRadius: stroke,
                    backgroundColor: '#777751',
                  }}
                />
                {leaf.key === selected && (
                  <Image
                    source={require('../../assets/tree/blade.png')}
                    fadeDuration={0}
                    resizeMode="stretch"
                    style={{
                      position: 'absolute',
                      left: stem - 2,
                      top: -2,
                      width: w + 4,
                      height: h + 4,
                      tintColor: '#174e59',
                    }}
                  />
                )}
                {colors.map((color, i) => {
                  const offset = (w * i) / colors.length;
                  return (
                    <View
                      key={color}
                      style={{
                        position: 'absolute',
                        overflow: 'hidden',
                        left: stem + offset,
                        width: w / colors.length,
                        height: h,
                      }}
                    >
                      <Image
                        source={require('../../assets/tree/blade.png')}
                        fadeDuration={0}
                        resizeMode="stretch"
                        style={{
                          position: 'absolute',
                          left: -offset,
                          width: w,
                          height: h,
                          tintColor: color,
                        }}
                      />
                    </View>
                  );
                })}
                <Image
                  source={require('../../assets/tree/veins.png')}
                  fadeDuration={0}
                  resizeMode="stretch"
                  style={{ position: 'absolute', left: stem, width: w, height: h }}
                />
                {leaf.learned && w > 19 && (
                  <Text
                    style={{
                      position: 'absolute',
                      left: stem + w * 0.44,
                      top: h * 0.15,
                      fontSize: Math.min(18, h * 0.58),
                      color: 'white',
                    }}
                  >
                    {'\u2713'}
                  </Text>
                )}
              </View>
            );
          })}
        </View>
        <View
          style={StyleSheet.absoluteFill}
          onStartShouldSetResponder={() => true}
          onResponderGrant={(e) => {
            const p = contact(e);
            gesture.current = { start: p, camera: live.current, moved: p.count > 1 };
            onGesture(true);
          }}
          onResponderStart={update}
          onResponderMove={update}
          onResponderEnd={update}
          onResponderTerminationRequest={() => false}
          onResponderTerminate={finish}
          onResponderRelease={(e) => {
            if (gesture.current && !gesture.current.moved)
              tap(e.nativeEvent.locationX, e.nativeEvent.locationY);
            finish();
          }}
        />
        <View style={styles.controls}>
          {[
            [copy.zoomOut, '−', camera.zoom / 1.6],
            [copy.zoomIn, '+', camera.zoom * 1.6],
            [copy.reset, '↺', 1],
          ].map(([label, symbol, z]) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={String(label)}
              style={styles.button}
              onPress={() => move({ ...live.current, zoom: Number(z) })}
            >
              <Text style={styles.icon}>{symbol}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Modal
        visible={choices.length > 0}
        transparent
        animationType="fade"
        onRequestClose={() => setChoices([])}
      >
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text style={styles.title}>{copy.words}</Text>
            <FlatList
              data={choices}
              keyExtractor={(item) => item.key}
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  style={styles.option}
                  onPress={() => {
                    setChoices([]);
                    onSelect(item);
                  }}
                >
                  <Text style={styles.title}>{item.word}</Text>
                  <Text>{item.entries[0].target_text}</Text>
                </Pressable>
              )}
            />
            <Pressable
              accessibilityRole="button"
              style={styles.option}
              onPress={() => setChoices([])}
            >
              <Text>{copy.cancel}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: { height, overflow: 'hidden', borderRadius: 18, backgroundColor: '#edf6ed' },
  controls: { position: 'absolute', left: 8, top: 8, flexDirection: 'row', gap: 4 },
  button: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: 'white',
  },
  icon: { fontSize: 23, color: '#21504a' },
  backdrop: { flex: 1, backgroundColor: '#142b3c55', justifyContent: 'center', padding: 24 },
  sheet: { maxHeight: '75%', backgroundColor: 'white', borderRadius: 18, padding: 16, gap: 8 },
  title: { fontWeight: '700', color: '#152b46', fontSize: 17 },
  option: { minHeight: 44, justifyContent: 'center', paddingVertical: 6 },
});
