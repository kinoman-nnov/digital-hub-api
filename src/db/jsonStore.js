import fsp from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export function createJsonStore(filePath) {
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
    try {
      // Если папка отсутствует, создаем со всеми вложенностями
      const dir = path.dirname(filePath);
      await fsp.mkdir(dir, { recursive: true });

      const tmpPath = `${filePath}.${crypto.randomUUID()}.tmp`;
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

// export async function readJson(filePath) {
//   try {
//     const rf = await fsp.readFile(filePath, 'utf8');
//     return JSON.parse(rf);
//   } catch (err) {
//     console.error(`Ошибка чтения файла: ${filePath}`, err);
//     throw err;
//   }
// }

// export async function writeJson(filePath, data) {
//   try {
//     const jsonFile = JSON.stringify(data, null, 2);
//     await fsp.writeFile(filePath, jsonFile, 'utf8');
//   } catch (err) {
//     console.error(`Ошибка записи файла: ${filePath}`, err);
//     throw err;
//   }
// }