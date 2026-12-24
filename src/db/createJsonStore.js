import fsp from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { PATHS_CONFIG } from "../config/paths.js";

const usersDb = PATHS_CONFIG.db.users;
const sessionsDb = PATHS_CONFIG.db.sessions;

export const jsonUsersStore = createJsonStore(usersDb);
export const jsonSessionsStore = createJsonStore(sessionsDb);

function createJsonStore(filePath) {
  // Очередь чтения/записи в БД чтобы избежать race conditions
  let queue = Promise.resolve();

  const enqueue = (task) => {
    const nextTask = queue.then(() => task());
    queue = nextTask.catch(() => { });
    return nextTask;
  }

  const readJson = async () => {
    try {
      const rf = await fsp.readFile(filePath, 'utf8');
      return JSON.parse(rf);
    } catch (err) {
      if (err.code === "ENOENT") return [];
      console.error(`Ошибка чтения файла: ${filePath}`, err);
      throw err;
    }
  }

  const writeJson = async (data) => {
    let tmpPath = null;
    try {
      // Если папка отсутствует, создаем со всеми вложенностями
      const dir = path.dirname(filePath);
      await fsp.mkdir(dir, { recursive: true });

      tmpPath = `${filePath}.${crypto.randomUUID()}.tmp`;
      const jsonFile = JSON.stringify(data, null, 2);
      await fsp.writeFile(tmpPath, jsonFile, 'utf-8');
      await fsp.rename(tmpPath, filePath);
    } catch (err) {
      // Удалить временный файл, если он ещё не успел создаться
      await fsp.unlink(tmpPath).catch(() => { });
      console.error(`Ошибка записи файла: ${filePath}`, err);
      throw err;
    }
  }

  return {
    getStore: () => enqueue(readJson),

    mutate: (handler) => {
      return enqueue(async () => {
        const data = await readJson();
        const result = await handler(data);
        await writeJson(result);
        return result;
      });
    }
  }
}