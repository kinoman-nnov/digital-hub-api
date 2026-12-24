import path from 'node:path';
import crypto from 'node:crypto';
import fsp from 'node:fs/promises';
import sharp from 'sharp';
import { PATHS_CONFIG } from '../../config/paths.js';
import { createUploadMiddleware } from './upload.js';

const AVATARS_DIR = PATHS_CONFIG.storage.uploads.avatars;
const DOCS_DIR = PATHS_CONFIG.storage.uploads.docs;

const avatarProcessor = async (tempFile) => {
  await fsp.mkdir(AVATARS_DIR, { recursive: true });  // ошибка не будет выброшена, даже если директория существует
  const filename = `${crypto.randomUUID()}.webp`;
  const finalPath = path.join(AVATARS_DIR, filename);

  await sharp(tempFile.path)
    .rotate()
    .resize(400, 400, { fit: 'cover', position: 'centre' })
    .webp({ quality: 82 })
    .toFile(finalPath);

  return {
    filename,
    path: finalPath,
    publicUrl: `/avatars/${filename}`
  };
};

const documentProcessor = async (tempFile, detected) => {
  await fsp.mkdir(DOCS_DIR, { recursive: true });
  const filename = `${crypto.randomUUID()}.${detected.ext}`;
  const finalPath = path.join(DOCS_DIR, filename);

  await fsp.copyFile(tempFile.path, finalPath);

  return {
    filename,
    path: finalPath,
    publicUrl: `/docs/${filename}`,
  };
};

export const uploadAvatar = createUploadMiddleware({
  fieldName: 'avatar',
  allowedMime: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  maxSizeMb: 10,
  processor: avatarProcessor,
});

// export const uploadDocument = createUploadMiddleware({
//   fieldName: 'document',
//   allowedMime: ['application/pdf', 'application/zip'],
//   maxSizeMb: 100,
//   processor: documentProcessor,
// });