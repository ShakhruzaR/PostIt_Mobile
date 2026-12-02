import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Board } from '../types';
import { BACKGROUNDS, backgroundColor } from '../utils';
import AppModal from './AppModal';
import Icon from './Icon';
import type { IconName } from './Icon';
import { Btn, ui } from './ui';
import { PB } from '@/constants/postit';

interface Props {
  board: Board;
  itemCount: number;
  isOwner: boolean;
  onClose: () => void;
  onSave: (patch: Partial<Pick<Board, 'title' | 'background_image'>>) => void;
  onDelete: () => Promise<void>;
}

export default function Settings({ board, itemCount, isOwner, onClose, onSave, onDelete }: Props) {
  const current = board.background_image || 'preset:cork';
  const isCustom = !current.startsWith('preset:');
  const [title, setTitle] = useState(board.title);
  const [bg, setBg] = useState(isCustom ? 'custom' : current);
  const [customUrl, setCustomUrl] = useState(isCustom ? current : '');
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const background = bg === 'custom' ? customUrl.trim() : bg;
  const canSave = title.trim().length > 0 && (bg !== 'custom' || /^https?:\/\//.test(customUrl.trim()));

  const save = () => {
    if (!canSave) return;
    const patch: Partial<Pick<Board, 'title' | 'background_image'>> = {};
    if (title.trim() !== board.title) patch.title = title.trim();
    if (background !== current) patch.background_image = background;
    if (Object.keys(patch).length) onSave(patch);
    onClose();
  };

  const doDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await onDelete(); // the board screen leaves once the board is gone
    } catch (e) {
      setDeleteError((e as Error).message);
      setDeleting(false);
    }
  };

  const swatch = (key: string, label: string, color: string, icon?: IconName) => (
    <Pressable key={key} onPress={() => setBg(key)} disabled={!isOwner} style={s.option}>
      <View style={[s.swatch, { backgroundColor: color }, bg === key && s.swatchOn]}>
        {icon && <Icon name={icon} size={22} color="#8a8178" />}
      </View>
      <Text style={s.optionLabel} numberOfLines={2}>{label}</Text>
    </Pressable>
  );

  return (
    <AppModal
      title="Board settings"
      onClose={onClose}
      footer={
        <>
          <Btn kind="outline" title="Cancel" onPress={onClose} />
          <Btn title="Save changes" onPress={save} disabled={!canSave || !isOwner} />
        </>
      }
    >
      {!isOwner && (
        <Text style={{ color: PB.muted, marginBottom: 12 }}>
          Only the board’s owner can change these settings or delete the board.
        </Text>
      )}

      <Text style={ui.label}>Board title</Text>
      <TextInput
        style={[ui.input, !isOwner && { opacity: 0.5 }]}
        value={title} onChangeText={setTitle} maxLength={80} editable={isOwner}
      />

      <Text style={[ui.label, { marginTop: 18 }]}>Background</Text>
      <View style={[s.options, !isOwner && { opacity: 0.5 }]}>
        {BACKGROUNDS.map((b) => swatch(b.key, b.label, backgroundColor(b.key)))}
        {swatch('custom', 'Image URL', '#eeeeee', 'image')}
      </View>
      {bg === 'custom' && isOwner && (
        <TextInput
          style={[ui.input, { marginTop: 10 }]} placeholder="https://…/background.jpg"
          value={customUrl} onChangeText={setCustomUrl} autoCapitalize="none" autoCorrect={false}
        />
      )}

      {isOwner && (
        <View style={s.danger}>
          <View style={{ flex: 1 }}>
            <Text style={s.dangerTitle}>Delete board</Text>
            <Text style={s.dangerText}>
              Permanently removes this board and its {itemCount} item{itemCount === 1 ? '' : 's'}. This can’t be undone.
            </Text>
            {deleteError && <Text style={ui.error}>{deleteError}</Text>}
          </View>
          {!confirming ? (
            <Btn small kind="outlineDanger" title="Delete board" onPress={() => setConfirming(true)} />
          ) : (
            <View style={{ gap: 8 }}>
              <Btn small kind="danger" title={deleting ? 'Deleting…' : 'Yes, delete'} onPress={doDelete} disabled={deleting} />
              <Btn small kind="outline" title="Keep it" onPress={() => setConfirming(false)} />
            </View>
          )}
        </View>
      )}
    </AppModal>
  );
}

const s = StyleSheet.create({
  options: { flexDirection: 'row', gap: 8 },
  option: { flex: 1, alignItems: 'center', gap: 4 },
  swatch: {
    width: '100%', aspectRatio: 4 / 3, borderRadius: 4, borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.15)', alignItems: 'center', justifyContent: 'center',
  },
  swatchOn: { borderColor: PB.ink },
  optionLabel: { fontSize: 11, color: PB.ink, textAlign: 'center' },
  danger: {
    flexDirection: 'row', alignItems: 'center', gap: 16, padding: 12, marginTop: 22,
    borderWidth: 1, borderColor: '#f3c6c2', borderRadius: 6, backgroundColor: '#fff8f7',
  },
  dangerTitle: { color: PB.pin, fontWeight: '700', fontSize: 14 },
  dangerText: { color: PB.muted, fontSize: 13, marginTop: 2 },
});