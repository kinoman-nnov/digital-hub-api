import compose from 'koa-compose';
import multer from '@koa/multer';
import fsp from 'node:fs/promises';
import crypto from 'node:crypto';
import { fileTypeFromFile } from 'file-type';
import { PATHS_CONFIG } from '../../config/paths.js';
import { AppError } from '../../services/utils/AppError.js';

const MULTER_ERROR_MAP = {
  LIMIT_FILE_SIZE: (maxMb) => AppError.payloadTooLarge(`Размер файла превышает допустимый лимит (${maxMb} МБ)`, 'PAYLOAD_TOO_LARGE'),
  LIMIT_FILE_COUNT: () => AppError.badRequest('Превышено допустимое количество файлов', 'BAD_REQUEST'),
  LIMIT_FIELD_KEY: () => AppError.badRequest('Слишком длинное имя поля', 'BAD_REQUEST'),
  LIMIT_FIELD_VALUE: () => AppError.badRequest('Слишком длинное значение текстового поля', 'BAD_REQUEST'),
  LIMIT_FIELD_COUNT: () => AppError.badRequest('Слишком много полей в форме', 'BAD_REQUEST'),
  LIMIT_UNEXPECTED_FILE: () => AppError.badRequest('Неожиданное файловое поле', 'BAD_REQUEST'),
};

export const createUploadMiddleware = ({
  fieldName,
  allowedMime,
  maxSizeMb = 5,
  processor,
}) => {
  const mimeSet = new Set(allowedMime);
  const maxBytes = maxSizeMb * 1024 * 1024;

  const catchMulterError = async (ctx, next) => {
    try {
      await next();
    } catch (err) {
      if (err.name === 'MulterError') {
        const multerErr = MULTER_ERROR_MAP[err.code];
        throw multerErr ? multerErr(maxSizeMb) : AppError.badRequest(err.message, 'BAD_REQUEST');
      }
      throw err;
    }
  };

  const storage = multer.diskStorage({
    destination(req, file, cb) {
      cb(null, PATHS_CONFIG.storage.tmp);
    },
    filename(req, file, cb) {
      cb(null, `${crypto.randomUUID()}.tmp`);
    }
  });

  const upload = multer({
    storage,
    limits: {
      fileSize: maxBytes,
      files: 5,
      fields: 20,
      parts: 25,
      fieldSize: 100 * 1024
    },
    fileFilter(req, file, cb) {
      if (mimeSet.has(file.mimetype)) {
        cb(null, true);
      } else {
        const error = AppError.unprocessable('Допустимы только изображения JPEG, PNG, GIF или WebP');
        cb(error, false);
      }
    }
  });

  const singleUpload = upload.single(fieldName);

  const processAndRollback = async (ctx, next) => {
    const tempFile = ctx.file;
    let finalFilePath = null;

    try {
      if (tempFile) {
        // Проверяем реальные магические байты
        const detected = await fileTypeFromFile(tempFile.path);
        if (!detected || !mimeSet.has(detected.mime)) {
          throw AppError.unprocessable('Файл повреждён или его содержимое не соответствует формату');
        }

        if (processor) {
          const result = await processor(tempFile, detected);
          finalFilePath = result.path;
          Object.assign(ctx.file, result);
        }
      }

      await next();

    } catch (err) {
      // При ошибке удаляем итоговый файл, если он уже был создан
      if (finalFilePath) {
        await fsp.unlink(finalFilePath).catch(() => { });
      }
      throw err;
    } finally {
      // Временный файл удаляем всегда, даже при ошибке
      if (tempFile?.path) {
        await fsp.unlink(tempFile.path).catch(() => { });
      }
    }
  };

  return compose([
    catchMulterError,
    singleUpload,
    processAndRollback
  ]);
}