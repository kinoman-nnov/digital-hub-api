import * as z from "zod";

// DTO-схема пользователя без Permission
export const UserDtoCommonSchema = z.object({
  id: z.union([z.number(), z.string()]),
  username: z.string().trim().toLowerCase().min(3).max(32),
  firstName: z.string().nullable().transform((val) => val ?? ''),
  middleName: z.string().nullable().transform((val) => val ?? ''),
  surName: z.string().nullable().transform((val) => val ?? ''),
  image: z.string().nullable().default(null),
  email: z.email().trim().toLowerCase().nullish().transform((val) => val || null),
});

const CrudPermissionSchema = z.object({
  C: z.boolean().default(false),
  R: z.boolean().default(false),
  U: z.boolean().default(false),
  D: z.boolean().default(false),
});

// DTO-схема прав доступа
export const PermissionDtoSchema = z.object({
  chat: CrudPermissionSchema.prefault({}),
  news: CrudPermissionSchema.prefault({}),
  settings: CrudPermissionSchema.prefault({}),
});

// DTO-схема обычного пользователя
export const UserDtoSchema = UserDtoCommonSchema.extend({
  permission: PermissionDtoSchema.prefault({}),
});