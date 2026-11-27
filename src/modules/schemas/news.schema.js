import * as z from "zod";
import { UserDtoCommonSchema } from "./user.schema.js";

export const CreateNewsSchema = z.object({
  title: z
    .string({ required_error: 'Поле title обязательно' })
    .trim()
    .min(1, 'Заголовок не может быть пустым')
    .max(100, 'Максимум 130 символов'),
  text: z
    .string({ required_error: 'Поле text обязательно' })
    .trim()
    .min(1, 'Текст новости не может быть пустым')
    .max(10000, 'Текст новости не может превышать 10000 символов')
});

export const NewsDtoSchema = z.object({
  id: z.union([z.number(), z.string()]),
  title: z.string(),
  text: z.string(),
  created_at: z.string(),
  user: UserDtoCommonSchema
});