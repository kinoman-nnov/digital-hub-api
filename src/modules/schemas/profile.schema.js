import { z } from 'zod';

// Переводим пустые поля в значение undefined, чтобы zod исключил их из схемы
const emptyStringToUndefined = (val) => (val.trim() === '' ? undefined : val);

export const UpdateProfileSchema = z
  .object({
    firstName: z.preprocess(emptyStringToUndefined, z.string().trim().min(1).max(64).optional()),
    middleName: z.preprocess(emptyStringToUndefined, z.string().trim().max(64).optional()),
    surName: z.preprocess(emptyStringToUndefined, z.string().trim().min(1).max(64).optional()),
    oldPassword: z.preprocess(emptyStringToUndefined, z.string().optional()),
    newPassword: z.preprocess(emptyStringToUndefined, z.string().min(6).max(128).optional()),
  })
  .strip()
  .refine((data) => Boolean(data.oldPassword) === Boolean(data.newPassword), {
    message: 'Для смены пароля необходимо передать оба поля: oldPassword и newPassword',
    path: ['newPassword'],
  });