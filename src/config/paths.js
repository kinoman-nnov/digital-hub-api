import path from "node:path";
import { fileURLToPath } from "node:url";
import { env } from './env.js';

const __filename = fileURLToPath(import.meta.url); // возвращает URL-адрес файла storage.js
const __dirname = path.dirname(__filename);

export const PROJECT_ROOT = path.resolve(__dirname, '../../');
// БД для разработки в виде JSON
export const DATA_DIR = path.resolve(PROJECT_ROOT, env.DATA_DIR);
// Хранилище файлов
export const STORAGE_DIR = path.resolve(PROJECT_ROOT, env.STORAGE_DIR);
export const UPLOADS_DIR = path.join(STORAGE_DIR, 'uploads');

export const PATHS_CONFIG = Object.freeze({
  root: PROJECT_ROOT,
  data: DATA_DIR,
  db: Object.freeze({
    users: path.join(DATA_DIR, 'users.json'),
    sessions: path.join(DATA_DIR, 'sessions.json'),
  }),
  storage: Object.freeze({
    root: STORAGE_DIR,
    tmp: path.join(STORAGE_DIR, 'tmp'),
    uploadsRoot: UPLOADS_DIR,
    uploads: Object.freeze({
      avatars: path.join(UPLOADS_DIR, 'avatars'),
      docs: path.join(UPLOADS_DIR, 'docs'),
    }),
  }),
});