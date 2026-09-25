import { supabase } from '@/lib/supabase';
const bucket = 'profile-avatars';
export async function getAvatar(userId: string) {
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(`${userId}/avatar.jpg`, 3600);
  if (error) {
    if (
      String((error as { statusCode?: string }).statusCode) === '404' ||
      /not found|does not exist/i.test(error.message)
    )
      return null;
    throw error;
  }
  return data.signedUrl;
}
export async function prepareAvatar(file: File): Promise<Blob> {
  if (
    !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
    file.size > 10 * 1024 * 1024
  )
    throw new Error('Invalid image');
  const bitmap = await createImageBitmap(file);
  try {
    if (!bitmap.width || !bitmap.height || bitmap.width * bitmap.height > 40000000)
      throw new Error('Invalid image');
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 512, 512);
    const side = Math.min(bitmap.width, bitmap.height);
    ctx.drawImage(
      bitmap,
      (bitmap.width - side) / 2,
      (bitmap.height - side) / 2,
      side,
      side,
      0,
      0,
      512,
      512,
    );
    return await new Promise((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Invalid image'))),
        'image/jpeg',
        0.86,
      ),
    );
  } finally {
    bitmap.close();
  }
}
export async function uploadAvatar(userId: string, file: File) {
  const image = await prepareAvatar(file);
  const { error } = await supabase.storage
    .from(bucket)
    .upload(`${userId}/avatar.jpg`, image, {
      upsert: true,
      contentType: 'image/jpeg',
      cacheControl: '0',
    });
  if (error) throw error;
  const url = await getAvatar(userId);
  return url ? `${url}&v=${Date.now()}` : null;
}
export async function removeAvatar(userId: string) {
  const { error } = await supabase.storage.from(bucket).remove([`${userId}/avatar.jpg`]);
  if (error) throw error;
}
