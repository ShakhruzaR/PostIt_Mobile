import { Pressable, StyleSheet, Text } from 'react-native';
import { PB } from '@/constants/postit';

type Kind = 'dark' | 'light' | 'danger' | 'outline' | 'outlineDanger';

const textColor: Record<Kind, string> = {
  dark: '#fff', light: PB.ink, danger: '#fff', outline: '#6c757d', outlineDanger: PB.pin,
};

export function Btn({ title, onPress, kind = 'dark', disabled, small }: {
  title: string; onPress: () => void; kind?: Kind; disabled?: boolean; small?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress} disabled={disabled}
      style={[ui.btn, small && ui.small, ui[kind], disabled && ui.disabled]}
    >
      <Text style={[ui.btnText, small && ui.smallText, { color: textColor[kind] }]}>{title}</Text>
    </Pressable>
  );
}

export const ui = StyleSheet.create({
  btn: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  small: { paddingVertical: 8, paddingHorizontal: 12 },
  dark: { backgroundColor: PB.ink },
  light: { backgroundColor: '#e9e4da' },
  danger: { backgroundColor: PB.pin },
  outline: { borderWidth: 1, borderColor: '#6c757d' },
  outlineDanger: { borderWidth: 1, borderColor: PB.pin },
  disabled: { opacity: 0.4 },
  btnText: { fontWeight: '600', fontSize: 15 },
  smallText: { fontSize: 14 },
  label: { fontWeight: '600', fontSize: 13, color: PB.ink, marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: '#ced4da', borderRadius: 6, paddingHorizontal: 12,
    paddingVertical: 10, fontSize: 16, backgroundColor: '#fff', color: PB.ink,
  },
  error: { color: PB.pin, fontSize: 13, marginTop: 8 },
  row: { flexDirection: 'row', gap: 10 },
});