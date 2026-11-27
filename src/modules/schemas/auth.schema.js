import * as z from "zod";
import { UserDtoSchema } from "./common/user.schema.js";

const RESERVED_USERNAMES = new Set(['admin', 'root', 'support', 'api', 'system']);
const baseUserNameSchema = z.
  string({ required_error: 'Поле username обязательно' })
  .trim()
  .toLowerCase();

export const RegisterUserSchema = z.object({
  username: baseUserNameSchema
    .min(3, 'Минимум 3 символа')
    .max(32, 'Максимум 32 символов')
    .regex(/^[a-z0-9_.-]+$/, 'Только латинские буквы, цифры, точка, дефис и подчеркивание')
    .refine((val) => !RESERVED_USERNAMES.has(val), 'Это имя пользователя зарезервировано'),
  password: z
    .string({ required_error: 'Пароль обязателен' })
    .min(8, 'Пароль должен быть не короче 8 символов'),
  firstName: z.string().trim().optional().default(''),
  middleName: z.string().trim().optional().default(''),
  surName: z.string().trim().optional().default(''),
}).strict();

export const LoginUserSchema = z.object({
  username: baseUserNameSchema
    .min(1, 'Минимум 1 символ'),
  password: z
    .string({ required_error: 'Введите пароль' })
    .min(1, 'Введите пароль')
}).strict();

// DTO-схема авторизованного пользователя
export const AuthUserDtoSchema = UserDtoSchema.extend({
  accessToken: z.string(),
  // Если из сервиса пришел объект Date, преобразуем его в миллисекунды (ms)
  accessTokenExpiredAt: z.union([z.number(), z.date()]).transform(
    (val) => val instanceof Date ? val.getTime() : val
  )
});