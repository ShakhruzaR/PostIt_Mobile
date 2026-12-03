import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import type { ContentPatch, ReminderItem } from '../types';
import { todayISO } from '../utils';
import AppModal from './AppModal';
import Icon from './Icon';
import { Btn } from './ui';
import { PB, cardShadow } from '@/constants/postit';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const toISO = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const fromISO = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const formatDue = (iso: string) => {
  const [, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}`;
};

interface Props {
  reminders: ReminderItem[];
  onAdd: (text: string, due: string | null) => void;
  onUpdate: (id: string, patch: ContentPatch) => void;
  onDelete: (id: string) => void;
}

function ReminderRow({ r, today, onUpdate, onDelete, onPickDate }: {
  r: ReminderItem; today: string;
  onUpdate: Props['onUpdate']; onDelete: Props['onDelete'];
  onPickDate: (id: string, due: string | null) => void;
}) {
  const [draft, setDraft] = useState(r.content.text);
  useEffect(() => setDraft(r.content.text), [r.content.text]);
  const done = r.content.done;
  const overdue = !done && r.content.due !== null && r.content.due < today;

  const commit = () => {
    const t = draft.trim();
    if (!t) setDraft(r.content.text);
    else if (t !== r.content.text) onUpdate(r._id, { text: t });
  };

  return (
    <View style={s.row}>
      <Pressable
        onPress={() => onUpdate(r._id, { done: !done })} hitSlop={8}
        style={[s.box, done && s.boxOn]} accessibilityLabel={done ? 'Mark as not done' : 'Mark as done'}
      >
        {done && <Icon name="check" size={14} color="#fff" strokeWidth={2.6} />}
      </Pressable>

      <View style={{ flex: 1 }}>
        <TextInput
          style={[s.rowText, done && s.rowDone]}
          value={draft} onChangeText={setDraft} onBlur={commit} onSubmitEditing={commit}
          returnKeyType="done" maxLength={200} multiline={false}
        />
        <View style={s.dueRow}>
          <Pressable style={s.dueBtn} onPress={() => onPickDate(r._id, r.content.due)} hitSlop={6}>
            <Icon name="calendar" size={13} color={overdue ? PB.pin : PB.muted} />
            <Text style={[s.due, overdue && s.overdue]}>
              {r.content.due ? `${overdue ? 'Overdue · ' : ''}${formatDue(r.content.due)}` : 'Add date'}
            </Text>
          </Pressable>
          {r.content.due && (
            <Pressable onPress={() => onUpdate(r._id, { due: null })} hitSlop={6}>
              <Text style={s.clearLink}>clear</Text>
            </Pressable>
          )}
        </View>
      </View>

      <Pressable onPress={() => onDelete(r._id)} hitSlop={8} style={s.del} accessibilityLabel="Delete reminder">
        <Icon name="x" size={18} color={PB.muted} />
      </Pressable>
    </View>
  );
}

export default function RemindersTab({ reminders, onAdd, onUpdate, onDelete }: Props) {
  const [text, setText] = useState('');
  const [due, setDue] = useState('');
  const [picker, setPicker] = useState<{ target: string; value: Date } | null>(null);
  const today = todayISO();

  const sorted = [...reminders].sort((a, b) => {
    if (a.content.done !== b.content.done) return a.content.done ? 1 : -1;
    const ad = a.content.due ?? '9999';
    const bd = b.content.due ?? '9999';
    if (ad !== bd) return ad < bd ? -1 : 1;
    return (a.createdAt ?? '') < (b.createdAt ?? '') ? -1 : 1;
  });
  const openCount = reminders.filter((r) => !r.content.done).length;
  const doneCount = reminders.length - openCount;

  const submit = () => {
    const t = text.trim();
    if (!t) return;
    onAdd(t, due || null);
    setText('');
    setDue('');
  };

  const applyDate = (target: string, d: Date) => {
    const iso = toISO(d);
    if (target === 'new') setDue(iso);
    else onUpdate(target, { due: iso });
  };

  const openPicker = (target: string, current: string | null) => {
    const value = current ? fromISO(current) : new Date();
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({ value, mode: 'date', onChange: (_e, d) => d && applyDate(target, d) });
    } else {
      setPicker({ target, value });
    }
  };

  return (
    <KeyboardAvoidingView style={s.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <View style={s.headerCard}>
          <Text style={s.caps}>Reminders</Text>
          <View style={s.count}><Text style={s.countText}>{openCount}</Text></View>
        </View>

        <View style={s.card}>
          {sorted.length === 0 ? (
            <Text style={s.empty}>Nothing yet. Add your first reminder below.</Text>
          ) : (
            sorted.map((r) => (
              <ReminderRow
                key={r._id} r={r} today={today}
                onUpdate={onUpdate} onDelete={onDelete} onPickDate={openPicker}
              />
            ))
          )}

          <View style={s.form}>
            <View style={s.group}>
              <TextInput
                style={s.groupInput} placeholder="Add a reminder…" placeholderTextColor="#868e96"
                value={text} onChangeText={setText} maxLength={200}
                onSubmitEditing={submit} returnKeyType="done"
              />
              <Pressable
                style={[s.groupBtn, due !== '' && s.groupBtnOn]}
                onPress={() => openPicker('new', due || null)} accessibilityLabel="Set a due date"
              >
                <Icon name="calendar" size={18} color={PB.ink} />
              </Pressable>
              <Pressable
                style={[s.addBtn, !text.trim() && s.addBtnOff]}
                onPress={submit} disabled={!text.trim()} accessibilityLabel="Add reminder"
              >
                <Icon name="plus" size={18} color="#fff" />
              </Pressable>
            </View>
            {due !== '' && (
              <View style={s.pending}>
                <Icon name="calendar" size={13} color={PB.muted} />
                <Text style={s.pendingText}>Due {formatDue(due)}</Text>
                <Pressable onPress={() => setDue('')} hitSlop={8}>
                  <Text style={s.clearLink}>clear</Text>
                </Pressable>
              </View>
            )}
          </View>

          {doneCount > 0 && (
            <Pressable onPress={() => reminders.filter((r) => r.content.done).forEach((r) => onDelete(r._id))}>
              <Text style={s.clearDone}>Clear {doneCount} completed</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>

      {picker && (
        <AppModal
          title="Due date"
          onClose={() => setPicker(null)}
          footer={
            <>
              <Btn kind="outline" title="Cancel" onPress={() => setPicker(null)} />
              <Btn
                title="Done"
                onPress={() => { applyDate(picker.target, picker.value); setPicker(null); }}
              />
            </>
          }
        >
          <DateTimePicker
            value={picker.value} mode="date" display="inline" themeVariant="light" accentColor={PB.ink}
            onChange={(_e, d) => d && setPicker({ ...picker, value: d })}
          />
        </AppModal>
      )}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: PB.page },
  content: { padding: 12, gap: 12 },
  headerCard: {
    backgroundColor: PB.card, borderRadius: 3, paddingVertical: 12, paddingHorizontal: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', ...cardShadow,
  },
  caps: { fontSize: 12, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase', color: PB.ink },
  count: {
    backgroundColor: PB.ink, borderRadius: 12, minWidth: 24, height: 24,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8,
  },
  countText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  card: {
    backgroundColor: PB.card, borderRadius: 3, paddingHorizontal: 14, paddingTop: 6, paddingBottom: 14, ...cardShadow,
  },
  empty: { color: PB.muted, fontSize: 14, paddingVertical: 10 },
  row: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: PB.line,
  },
  box: {
    width: 22, height: 22, borderRadius: 4, borderWidth: 1.5, borderColor: '#adb5bd',
    alignItems: 'center', justifyContent: 'center', marginTop: 1,
  },
  boxOn: { backgroundColor: PB.ink, borderColor: PB.ink },
  rowText: { fontSize: 15, color: PB.ink, padding: 0 },
  rowDone: { color: PB.muted, textDecorationLine: 'line-through' },
  dueRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 3 },
  dueBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  due: { fontSize: 12, color: PB.muted },
  overdue: { color: PB.pin, fontWeight: '600' },
  clearLink: { fontSize: 12, color: PB.select },
  del: { opacity: 0.55, padding: 2 },
  form: { marginTop: 12 },
  group: { flexDirection: 'row' },
  groupInput: {
    flex: 1, height: 44, borderWidth: 1, borderColor: '#ced4da', borderTopLeftRadius: 6,
    borderBottomLeftRadius: 6, paddingHorizontal: 12, fontSize: 16, color: PB.ink,
  },
  groupBtn: {
    width: 46, height: 44, borderWidth: 1, borderColor: '#adb5bd', marginLeft: -1,
    alignItems: 'center', justifyContent: 'center',
  },
  groupBtnOn: { borderColor: PB.ink },
  addBtn: {
    width: 46, height: 44, backgroundColor: PB.ink, borderTopRightRadius: 6, borderBottomRightRadius: 6,
    alignItems: 'center', justifyContent: 'center',
  },
  addBtnOff: { backgroundColor: '#6c757d' },
  pending: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  pendingText: { fontSize: 13, color: PB.muted },
  clearDone: { color: PB.muted, fontSize: 13, marginTop: 14 },
});