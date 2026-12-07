import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import { parse, serialize } from '@/data/backup';
import { load } from '@/data/repository';
import { toKey } from '@/domain/dates';

/** Foto cuadrada de 320 px como data URI, o null si se cancela. */
export async function pickAvatar(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
  });
  const asset = result.assets?.[0];
  if (!asset) return null;
  const image = await ImageManipulator.manipulate(asset.uri).resize({ width: 320 }).renderAsync();
  const { base64 } = await image.saveAsync({
    format: SaveFormat.JPEG,
    compress: 0.8,
    base64: true,
  });
  return base64 ? `data:image/jpeg;base64,${base64}` : null;
}

export async function exportBackup() {
  const file = new File(Paths.cache, `DailyFlow ${toKey(new Date())}.json`);
  file.create({ overwrite: true });
  await file.write(serialize(load()));
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json' });
}

/** undefined = cancelado; null = archivo inválido. */
export async function pickBackup() {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/json',
    copyToCacheDirectory: true,
  });
  const asset = result.assets?.[0];
  return asset ? parse(await new File(asset.uri).text()) : undefined;
}
