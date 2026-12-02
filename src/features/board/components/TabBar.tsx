import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from './Icon';
import type { IconName } from './Icon';
import { PB } from '@/constants/postit';

export type Tab = 'board' | 'reminders';

function TabButton({ label, icon, active, badge, onPress }: {
  label: string; icon: IconName; active: boolean; badge?: number; onPress: () => void;
}) {
  return (
    <Pressable style={styles.tab} onPress={onPress}>
      <Icon name={icon} size={22} color={active ? '#fff' : '#9a8d7e'} />
      <Text style={[styles.label, active && styles.labelOn]}>{label}</Text>
      {!!badge && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      )}
    </Pressable>
  );
}

export default function TabBar({ tab, onChange, openReminders }: {
  tab: Tab; onChange: (t: Tab) => void; openReminders: number;
}) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(bottom, 8) }]}>
        <TabButton
        label="Reminders"
        icon="bell"
        active={tab === 'reminders'}
        badge={openReminders}
        onPress={() => onChange('reminders')}
        />

        <TabButton
        label="Board"
        icon="sticky"
        active={tab === 'board'}
        onPress={() => onChange('board')}
        />
    </View>
    );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: '#161210', borderTopWidth: 1, borderTopColor: '#3a2e25', paddingTop: 6 },
  tab: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 4 },
  label: { color: '#9a8d7e', fontSize: 12 },
  labelOn: { color: '#fff', fontWeight: '600' },
  badge: {
    position: 'absolute', top: 0, right: '28%', minWidth: 18, height: 18, borderRadius: 9,
    backgroundColor: PB.pin, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4,
  },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
});