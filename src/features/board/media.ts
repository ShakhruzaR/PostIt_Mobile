import { Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { MAX_IMAGE_DATA_URL } from './utils';

export type Picked = { src: string; width: number; height: number };

// Returns image that can be stored in DB by api
export async function pickImage(): Promise<Picked | null> {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  if (res.canceled) return null;
  const asset = res.assets[0];
  const landscape = asset.width >= asset.height;

  // compress size and quality  until the data URL fits 
  for (const maxDim of [900, 700, 520, 400, 300]) {
    const scale = Math.min(1, maxDim / Math.max(asset.width, asset.height));
    const size = landscape
      ? { width: Math.round(asset.width * scale) }
      : { height: Math.round(asset.height * scale) };
    const ref = await ImageManipulator.manipulate(asset.uri).resize(size).renderAsync();
    for (const quality of [0.82, 0.7, 0.58, 0.45]) {
      const out = await ref.saveAsync({ format: SaveFormat.JPEG, compress: quality, base64: true });
      const src = `data:image/jpeg;base64,${out.base64}`;
      if (src.length <= MAX_IMAGE_DATA_URL) return { src, width: out.width, height: out.height };
    }
  }
  throw new Error('That image couldn’t be compressed enough to save. Try a smaller one or paste an image link.');
}

export function measureImage(url: string): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) =>
    Image.getSize(url, (width, height) => resolve({ width, height }), () => resolve(null)),
  );
}