import 'dotenv/config';
import { envSchema } from '../modules/schemas/common/env.schema.js';

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Ошибка валидации переменных окружения:', parsed.error.stack);
  process.exit(1);
}

export const env = Object.freeze(parsed.data);