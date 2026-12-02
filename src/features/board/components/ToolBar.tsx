import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { CanvasItem } from '../types';
import { NOTE_COLORS, STICKERS } from '../constants';
import Icon from './Icon';
import type { IconName } from './Icon';
import { PB } from '@/constants/postit';

type Panel = 'sticker' | 'color' | null;

interface Props {
  selected: CanvasItem | null;
  onAddNote: (variant: 'sticky' | 'paper') => void;
  onAddImage: () => void;
  onAddVideo: () => void;
  onAddSticker: (emoji: string) => void;
  onColor: (color: string) => void;
  onFront: () => void;
  onBack: () => void;
  onDuplicate: () => void;
  onStraighten: () => void;
  onDelete: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
}

function Tool({ icon, label, onPress, disabled, active }: {
  icon: IconName; label: string; onPress: () => void; disabled?: boolean; active?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress} disabled={disabled} accessibilityLabel={label}
      style={({ pressed }) => [styles.tool, active && styles.active, pressed && !active && styles.pressed]}
    >
      <Icon name={icon} size={22} color={active ? '#fff' : disabled ? PB.disabled : PB.ink} />
    </Pressable>
  );
}

export default function Toolbar(p: Props) {
  const [panel, setPanel] = useState<Panel>(null);
  const toggle = (next: Panel) => setPanel((cur) => (cur === next ? null : next));
  const run = (fn: () => void) => () => { setPanel(null); fn(); };
  const has = !!p.selected;
  const note = p.selected?.type === 'text';

  return (
    <View style={styles.wrap}>
      {panel === 'sticker' && (
        <View style={styles.panel}>
          {STICKERS.map((s) => (
            <Pressable key={s} onPress={run(() => p.onAddSticker(s))} style={styles.sticker}>
              <Text style={styles.emoji}>{s}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {panel === 'color' && note && (
        <View style={styles.panel}>
          {NOTE_COLORS.map((c) => (
            <Pressable
              key={c}
              onPress={() => p.onColor(c)}
              style={[
                styles.dot,
                { backgroundColor: c },
                p.selected?.type === 'text' && p.selected.content.color === c && styles.dotOn,
              ]}
            />
          ))}
        </View>
      )}

      <ScrollView
        horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row} keyboardShouldPersistTaps="handled"
      >
        <Tool icon="sticky" label="Add sticky note" onPress={run(() => p.onAddNote('sticky'))} />
        <Tool icon="paper" label="Add paper note" onPress={run(() => p.onAddNote('paper'))} />
        <Tool icon="image" label="Add image" onPress={run(p.onAddImage)} />
        <Tool icon="video" label="Add video" onPress={run(p.onAddVideo)} />
        <Tool icon="sticker" label="Add sticker" active={panel === 'sticker'} onPress={() => toggle('sticker')} />
        <View style={styles.sep} />
        <Tool icon="palette" label="Note colour" disabled={!note} active={panel === 'color'} onPress={() => toggle('color')} />
        <Tool icon="front" label="Bring to front" disabled={!has} onPress={run(p.onFront)} />
        <Tool icon="back" label="Send to back" disabled={!has} onPress={run(p.onBack)} />
        <Tool icon="duplicate" label="Duplicate" disabled={!has} onPress={run(p.onDuplicate)} />
        <Tool icon="rotate" label="Straighten" disabled={!has} onPress={run(p.onStraighten)} />
        <Tool icon="trash" label="Delete" disabled={!has} onPress={run(p.onDelete)} />
        <View style={styles.sep} />
        <Tool icon="zoomOut" label="Zoom out" onPress={p.onZoomOut} />
        <Tool icon="zoomIn" label="Zoom in" onPress={p.onZoomIn} />
        <Tool icon="fit" label="Fit all" onPress={p.onFit} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: PB.card, borderTopWidth: 1, borderTopColor: PB.line },
  row: { flexDirection: 'row', alignItems: 'center', gap: 2, padding: 6 },
  tool: { width: 44, height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  active: { backgroundColor: PB.ink },
  pressed: { backgroundColor: '#f1ece5' },
  sep: { width: 1, height: 26, backgroundColor: PB.line, marginHorizontal: 6 },
  panel: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 12,
    borderBottomWidth: 1, borderBottomColor: PB.line, backgroundColor: PB.card,
  },
  sticker: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 8, backgroundColor: '#f6f2ec' },
  emoji: { fontSize: 26 },
  dot: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: '#d8d1c4' },
  dotOn: { borderColor: PB.ink, borderWidth: 3 },
});