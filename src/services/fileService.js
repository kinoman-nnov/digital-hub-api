import fsp from 'node:fs/promises';
import path from 'node:path';
import { UPLOADS_DIR } from '../config/paths.js';

export async function deleteFileByPublicUrl(publicUrl) {
  if (!publicUrl || typeof publicUrl !== 'string') {
    return false;
  }

  // Убираем query-параметры и слэши в начале строки ('/avatars/uuid.webp?v=1'), если переданы
  const relativePath = publicUrl.split('?')[0].replace(/^\/+/, '');
  if (!relativePath) {
    return false;
  }

  const fullPath = path.resolve(UPLOADS_DIR, relativePath);

  // Защита от Path Traversal
  if (!fullPath.startsWith(UPLOADS_DIR + path.sep)) {
    return false;
  }

  try {
    await fsp.unlink(fullPath);
    return true;
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error(`[FILE_CLEANUP_ERROR] Не удалось удалить ${fullPath}:`, err.message);
    }
    return false;
  }
}

// Удаление массива файлов по их публичным URL
export async function deleteFilesByPublicUrls(publicUrls = []) {
  await Promise.allSettled(publicUrls.map((url) => deleteFileByPublicUrl(url)));
}