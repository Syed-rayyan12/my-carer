import { readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { env } from '../../config/env.js';
import { prisma } from '../../config/db.js';
import { r2 } from '../../config/r2.js';

const legacyRoot = resolve(env.UPLOAD_DIR);
export type UploadMetadata = {
  id: string;
  userId: string;
  name: string;
  type: string;
  purpose: 'photo' | 'seeker-photo' | 'qualification' | 'verification';
  createdAt: string;
};
export async function storeFile(meta: UploadMetadata, bytes: Buffer) {
  const data = { ...meta, createdAt: new Date(meta.createdAt) };
  if (!r2) {
    await prisma.uploadedFile.create({ data: { ...data, content: Uint8Array.from(bytes) } });
    return;
  }

  const objectKey = `uploads/${meta.id}`;
  await r2.put(objectKey, bytes, meta.type);
  try {
    await prisma.uploadedFile.create({ data: { ...data, objectKey } });
  } catch (error) {
    // Only remove the object if the database confirms the write did not commit.
    const stored = await prisma.uploadedFile.findUnique({ where: { id: meta.id }, select: { id: true } })
      .catch(() => undefined);
    if (stored === null) await r2.delete(objectKey).catch(() => undefined);
    throw error;
  }
}
export async function readUploadMetadata(id: string): Promise<UploadMetadata | null> {
  const file = await prisma.uploadedFile.findUnique({
    where: { id },
    select: { id: true, userId: true, name: true, type: true, purpose: true, createdAt: true },
  });
  return file
    ? {
        ...file,
        purpose: file.purpose as UploadMetadata['purpose'],
        createdAt: file.createdAt.toISOString(),
      }
    : null;
}
export async function readUpload(id: string, canRead: (meta: UploadMetadata) => boolean) {
  const file = await prisma.uploadedFile.findUnique({ where: { id } });
  if (file) {
    const { content, objectKey, createdAt, purpose, ...details } = file;
    const meta = { ...details, purpose: purpose as UploadMetadata['purpose'], createdAt: createdAt.toISOString() };
    if (!canRead(meta)) return null;
    if (objectKey && !r2) throw new Error('R2 configuration is required to read this upload');
    const bytes = objectKey ? await r2?.read(objectKey) : content && Buffer.from(content);
    if (!bytes) throw new Error('Upload has no stored content');
    return { meta, bytes };
  }
  // Keep existing files readable when an older deployment used a mounted volume.
  try {
    const meta = JSON.parse(
      await readFile(join(legacyRoot, `${id}.json`), 'utf8'),
    ) as UploadMetadata;
    if (!canRead(meta)) return null;
    return { meta, bytes: await readFile(join(legacyRoot, `${id}.bin`)) };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
}
