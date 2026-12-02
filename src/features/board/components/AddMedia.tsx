import { useState } from 'react';
import { Image, Text, TextInput, View } from 'react-native';
import AppModal from './AppModal';
import { Btn, ui } from './ui';
import { parseYouTubeId } from '../utils';
import { pickImage } from '../media';
import type { Picked } from '../media';

type ImageSource = { photo: Picked } | { url: string };

type Props =
  | { kind: 'image'; onClose: () => void; onSubmit: (source: ImageSource, caption: string) => Promise<void> }
  | { kind: 'video'; onClose: () => void; onSubmit: (url: string) => Promise<void> };

export default function AddMedia(props: Props) {
  const [url, setUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [photo, setPhoto] = useState<Picked | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const videoId = props.kind === 'video' ? parseYouTubeId(url) : null;
  const valid = props.kind === 'video' ? !!videoId : !!photo || /^https?:\/\/\S+$/.test(url.trim());

  const choose = async () => {
    setBusy(true);
    setError(null);
    try {
      const p = await pickImage();
      if (p) { setPhoto(p); setUrl(''); }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    if (!valid || busy) return;
    setBusy(true);
    setError(null);
    try {
      if (props.kind === 'video') await props.onSubmit(url.trim());
      else await props.onSubmit(photo ? { photo } : { url: url.trim() }, caption.trim());
      props.onClose();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <AppModal title={props.kind === 'video' ? 'Add YouTube video' : 'Add image'} onClose={props.onClose}>
      {props.kind === 'video' ? (
        <>
          <Text style={ui.label}>YouTube link</Text>
          <TextInput
            style={ui.input} placeholder="https://youtu.be/…" value={url} onChangeText={setUrl}
            autoCapitalize="none" autoCorrect={false}
          />
          {url !== '' && !videoId && <Text style={ui.error}>That doesn’t look like a YouTube video link.</Text>}
          {videoId && (
            <Image
              source={{ uri: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` }}
              style={{ height: 160, borderRadius: 10, marginTop: 12 }}
            />
          )}
        </>
      ) : (
        <>
          <Btn
            title={photo ? 'Choose a different photo' : 'Choose from photos'}
            kind="light" onPress={choose} disabled={busy}
          />
          {photo && (
            <Image
              source={{ uri: photo.src }} resizeMode="contain"
              style={{ height: 140, borderRadius: 10, marginTop: 12 }}
            />
          )}
          <Text style={{ textAlign: 'center', color: '#8a7f72', marginVertical: 12 }}>or paste a link</Text>
          <TextInput
            style={ui.input} placeholder="https://…/photo.jpg" value={url}
            onChangeText={(t) => { setUrl(t); if (t) setPhoto(null); }}
            autoCapitalize="none" autoCorrect={false}
          />
          <Text style={[ui.label, { marginTop: 14 }]}>Caption (optional)</Text>
          <TextInput style={ui.input} value={caption} onChangeText={setCaption} maxLength={120} />
        </>
      )}
      {error && <Text style={ui.error}>{error}</Text>}
      <View style={[ui.row, { marginTop: 18 }]}>
        <View style={{ flex: 1 }}><Btn title="Cancel" kind="light" onPress={props.onClose} /></View>
        <View style={{ flex: 1 }}>
          <Btn title={busy ? 'Working…' : 'Add to board'} onPress={submit} disabled={!valid || busy} />
        </View>
      </View>
    </AppModal>
  );
}