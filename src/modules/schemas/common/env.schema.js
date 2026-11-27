import * as z from 'zod';

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().default(3000),

    // API и сеть
    API_VERSION: z.string().default('v1.0'),
    // API_BASE_URL: z.url('API_BASE_URL должен быть валидным URL'),

    // Пути
    STORAGE_DIR: z.string().min(1).default('./storage'),
    DATA_DIR: z.string().min(1).default('./data/dev-db'),

    // Безопасность (JWT и Cookies)
    // COOKIE_SECRET: z.string().min(32, 'Cookie secret должен быть не короче 32 символов'), // избыточен для BFF паттерна
    JWT_ACCESS_SECRET: z.string().min(32, 'Access secret должен быть не короче 32 символов'),
    JWT_REFRESH_SECRET: z.string().min(32, 'Refresh secret должен быть не короче 32 символов'),
    JWT_ACCESS_EXPIRES_IN: z.coerce.number().default(900), // 15 мин
    JWT_REFRESH_EXPIRES_IN: z.coerce.number().default(604800), // 7 дней
  })
  .refine(
    (data) => data.JWT_ACCESS_SECRET !== data.JWT_REFRESH_SECRET, // если true, — валидация проходит дальше
    { message: 'Access и Refresh секреты не должны совпадать!' } // если false — Zod прерывает проверку и записывает указанный message в объект ошибок}
  );