import { useEffect, useRef, useState } from 'react';
import { View, Text, ActivityIndicator, useWindowDimensions, Keyboard, Alert, Pressable, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useBoard } from '@/features/board/useBoard';
import Canvas from '@/features/board/components/Canvas';
import { fetchYouTubeTitle, fitSize, fitViewport, jitter, parseYouTubeId } from '@/features/board/utils';
import type { CanvasItem, NewItem, Viewport } from '@/features/board/types';
import { clearSession, getSession } from '@/services/session';
import { PB } from '@/constants/postit';
import type { CanvasHandle } from '@/features/board/components/Canvas';
import TopBar from '@/features/board/components/TopBar';
import Toolbar from '@/features/board/components/ToolBar';
import TabBar from '@/features/board/components/TabBar';
import type { Tab } from '@/features/board/components/TabBar';
import RemindersTab from '@/features/board/components/RemindersTabs';
import AddMedia from '@/features/board/components/AddMedia';
import Settings from '@/features/board/components/Settings';
import { NOTE_COLORS } from '@/features/board/constants';
import { measureImage } from '@/features/board/media';
import type { Picked } from '@/features/board/media';

const LAST_BOARD = 'boardId';

export default function BoardScreen() {
  const { boardId } = useLocalSearchParams<{ boardId: string }>();
  const { width, height } = useWindowDimensions();
  const vpKey = `viewport:${boardId}`;
  const [viewport, setViewport] = useState<Viewport | null>(null);
  const [savedChecked, setSavedChecked] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const canvas = useRef<CanvasHandle>(null);
  const [tab, setTab] = useState<Tab>('board');
  const [modal, setModal] = useState<'image' | 'video' | 'settings' | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const stopEditing = () => {
    setEditingId(null);
    Keyboard.dismiss();
  };

  const {
    board, canvasItems, reminders, loadState, error, maxZ, updateItem,
    addItem, removeItem, updateBoard, deleteBoard, saving, clearError,
  } = useBoard(boardId, async () => {
    await clearSession();
    router.replace('/auth/login');
  });

  const bringToFront = (id: string) => {
  const it = canvasItems.find((i) => i._id === id);
  if (!it) return;
  const atTop = canvasItems.filter((i) => i.content.z === maxZ).length;
  if (it.content.z < maxZ || atTop > 1) updateItem(id, { z: maxZ + 1 });
  };

  const selected: CanvasItem | null = canvasItems.find((i) => i._id === selectedId) ?? null;
  const isOwner = !board?.ownerId || board.ownerId === userId; // old boards have no owner: let the server decide
  const openReminders = reminders.filter((r) => !r.content.done).length;

  const signOut = async () => {
    await clearSession();
    router.replace('/auth/login');
  };

  const placeAt = (w: number, h: number) => {
    const c = canvas.current?.center() ?? { x: 0, y: 0 };
    return { x: Math.round(c.x - w / 2 + jitter(160)), y: Math.round(c.y - h / 2 + jitter(160)) };
  };

  const create = async (item: NewItem, edit = false) => {
    const created = await addItem(item);
    if (created && created.type !== 'checklist') {
      setSelectedId(created._id);
      if (edit) setEditingId(created._id);
    }
    return created;
  };

  const addNote = (variant: 'sticky' | 'paper') => {
    const w = variant === 'sticky' ? 200 : 240;
    const h = variant === 'sticky' ? 200 : 260;
    create(
      {
        type: 'text',
        content: { ...placeAt(w, h), w, h, rotation: jitter(4), z: maxZ + 1, variant, color: NOTE_COLORS[0], text: '' },
      },
      true,
    );
  };

  const addSticker = (emoji: string) =>
    create({
      type: 'sticker',
      content: { ...placeAt(110, 110), w: 110, h: 110, rotation: jitter(16), z: maxZ + 1, emoji },
    });

  const addImage = async (src: string, imgW: number, imgH: number, caption: string) => {
    const { w, h } = fitSize(imgW, imgH, 300);
    const frameH = h + (caption ? 34 : 0) + 20; // photo border + caption strip
    await create({
      type: 'image',
      content: { ...placeAt(w + 20, frameH), w: w + 20, h: frameH, rotation: jitter(5), z: maxZ + 1, src, caption },
    });
  };

  const submitImage = async (source: { photo: Picked } | { url: string }, caption: string) => {
    if ('photo' in source) {
      await addImage(source.photo.src, source.photo.width, source.photo.height, caption);
      return;
    }
    const size = await measureImage(source.url);
    if (!size) throw new Error('That image couldn’t be loaded. Check the link points straight to an image.');
    await addImage(source.url, size.width, size.height, caption);
  };

  const submitVideo = async (url: string) => {
    const videoId = parseYouTubeId(url);
    if (!videoId) throw new Error('That doesn’t look like a YouTube video link.');
    const w = 340;
    const h = 262;
    const created = await create({
      type: 'link',
      content: { ...placeAt(w, h), w, h, rotation: 0, z: maxZ + 1, url, videoId, title: '' },
    });
    if (created) {
      const title = await fetchYouTubeTitle(videoId);
      if (title) updateItem(created._id, { title });
    }
  };

  const sendToBack = (id: string) => {
    const minZ = canvasItems.reduce((m, i) => Math.min(m, i.content.z), Infinity);
    updateItem(id, { z: Math.min(0, minZ) - 1 });
  };

  const duplicate = (item: CanvasItem) =>
    create({
      type: item.type,
      content: { ...item.content, x: item.content.x + 28, y: item.content.y + 28, z: maxZ + 1 },
    } as NewItem);

  const confirmDelete = () => {
    if (!selectedId) return;
    Alert.alert('Delete this item?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          removeItem(selectedId);
          setSelectedId(null);
          setEditingId(null);
        },
      },
    ]);
  };


  // with saved viewport get from async storage 
  useEffect(() => {
    AsyncStorage.getItem(vpKey)
      .then((raw) => {
        if (!raw) return;
        const v = JSON.parse(raw) as Viewport;
        if (Number.isFinite(v.x) && Number.isFinite(v.y) && v.zoom > 0) setViewport(v);
      })
      .catch(() => {})
      .finally(() => setSavedChecked(true));
  }, [vpKey]);

  // nothing saved add canvas items to view port using window dimensions
  useEffect(() => {
    if (savedChecked && !viewport && loadState === 'ready') {
      setViewport(fitViewport(canvasItems, width, height));
    }
  }, [savedChecked, viewport, loadState]);

  // check the owner
  useEffect(() => {
    getSession().then((s) => setUserId(s?.id ?? null));
  }, []);

  // board deleted make new one
  useEffect(() => {
    if (loadState !== 'deleted') return;
    AsyncStorage.multiRemove([vpKey, LAST_BOARD]).finally(() => router.replace('/board'));
  }, [loadState]);

  if (loadState === 'error') {
    return (
      <View style={styles.center}>
        <Text style={{ color: '#fff' }}>{error ?? 'Could not load this board'}</Text>
      </View>
    );
  }

  if (loadState === 'loading' || loadState === 'deleted' || !viewport) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  // display board
  return (
    <View style={{ flex: 1, backgroundColor: PB.ink }}>
      <TopBar
        title={board?.title ?? ''}
        saving={saving}
        onHome={() => router.replace('/dashboard')}
        onSettings={() => setModal('settings')}
        onSignOut={signOut}
      />

      {error ? (
        <Pressable onPress={clearError} style={styles.banner}>
          <Text style={styles.bannerText}>{error} (tap to dismiss)</Text>
        </Pressable>
      ) : null}

      {/* maintains pan and zoom when switching tabs */}
      <View style={{ flex: 1, display: tab === 'board' ? 'flex' : 'none' }}>
        <Canvas
          ref={canvas}
          items={canvasItems}
          selectedId={selectedId}
          editingId={editingId}
          background={board?.background_image || 'preset:cork'}
          initialViewport={viewport}
          onViewport={(v) => AsyncStorage.setItem(vpKey, JSON.stringify(v)).catch(() => {})}
          onSelect={(id) => {
            setSelectedId(id);
            if (id !== editingId) stopEditing();
          }}
          onChange={updateItem}
          onBringToFront={bringToFront}
          onStartEdit={(id) => {
            setSelectedId(id);
            setEditingId(id);
          }}
          onStopEdit={stopEditing}
        />
        {canvasItems.length === 0 && (
          <View pointerEvents="none" style={styles.empty}>
            <Text style={styles.emptyText}>Tap Sticky or Paper below to add your first note</Text>
          </View>
        )}
      </View>

      {tab === 'board' && editingId === null && (
        <Toolbar
          selected={selected}
          onAddNote={addNote}
          onAddImage={() => setModal('image')}
          onAddVideo={() => setModal('video')}
          onAddSticker={addSticker}
          onColor={(c) => selected && updateItem(selected._id, { color: c })}
          onFront={() => selected && bringToFront(selected._id)}
          onBack={() => selected && sendToBack(selected._id)}
          onDuplicate={() => selected && duplicate(selected)}
          onStraighten={() => selected && updateItem(selected._id, { rotation: 0 })}
          onDelete={confirmDelete}
          onZoomIn={() => canvas.current?.zoomBy(1.25)}
          onZoomOut={() => canvas.current?.zoomBy(0.8)}
          onFit={() => canvas.current?.fit()}
        />
      )}

      {tab === 'reminders' && (
        <RemindersTab
          reminders={reminders}
          onAdd={(text, due) => addItem({ type: 'checklist', content: { text, done: false, due } })}
          onUpdate={updateItem}
          onDelete={removeItem}
        />
      )}

      <TabBar
        tab={tab}
        openReminders={openReminders}
        onChange={(t) => {
          stopEditing();
          setTab(t);
        }}
      />

      {modal === 'image' && <AddMedia kind="image" onClose={() => setModal(null)} onSubmit={submitImage} />}
      {modal === 'video' && <AddMedia kind="video" onClose={() => setModal(null)} onSubmit={submitVideo} />}
      {modal === 'settings' && board && (
        <Settings
          board={board}
          itemCount={canvasItems.length + reminders.length}
          isOwner={isOwner}
          onClose={() => setModal(null)}
          onSave={(patch) => updateBoard(patch)}
          onDelete={deleteBoard}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: PB.ink },
  banner: { backgroundColor: '#7a2822', padding: 10 },
  bannerText: { color: '#fff', fontSize: 13 },
  empty: { position: 'absolute', left: 0, right: 0, bottom: 24, alignItems: 'center' },
  emptyText: { color: '#fff', backgroundColor: 'rgba(0,0,0,0.45)', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 14 },
});