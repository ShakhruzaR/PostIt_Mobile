import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from './Icon';
import type { IconName } from './Icon';
import { PB } from '@/constants/postit';

interface Props {
  title: string;
  saving: boolean;
  onHome: () => void;
  onSettings: () => void;
  onSignOut: () => void;
}

function IconBtn({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress} hitSlop={6} accessibilityLabel={label}
      style={({ pressed }) => [styles.btn, pressed && { backgroundColor: '#4a3c30' }]}
    >
      <Icon name={icon} size={20} color="#fff" />
    </Pressable>
  );
}

export default function TopBar({ title, saving, onHome, onSettings, onSignOut }: Props) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: top + 6 }]}>
      <IconBtn icon="home" label="All boards" onPress={onHome} />
      <View style={styles.titleWrap}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <Text style={styles.status}>{saving ? 'Saving…' : 'All changes saved'}</Text>
      </View>
      <IconBtn icon="settings" label="Board settings" onPress={onSettings} />
      <IconBtn icon="logout" label="Sign out" onPress={onSignOut} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingBottom: 8, backgroundColor: '#161210' },
  titleWrap: { flex: 1 },
  title: { color: '#fff', fontSize: 22, fontFamily: PB.hand },
  status: { color: '#9a8d7e', fontSize: 11 },
  btn: { width: 38, height: 38, borderRadius: 8, backgroundColor: '#3a2e25', alignItems: 'center', justifyContent: 'center' },
});