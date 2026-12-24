import * as z from "zod";

export const UserIdParamsSchema = z.object({
  id: z.uuid({ error: 'Некорректный формат ID (ожидается UUID)' }),
}).strict();

// DTO-схема пользователя без Permission
export const UserCommonSchema = UserIdParamsSchema.extend({
  username: z.string().trim().toLowerCase().min(3).max(32),
  firstName: z.string().nullable().transform((val) => val ?? ''),
  middleName: z.string().nullable().transform((val) => val ?? ''),
  surName: z.string().nullable().transform((val) => val ?? ''),
  avatar: z.string().nullable().default(null),
  email: z.email().trim().toLowerCase().nullish().transform((val) => val || null),
}).strip();

const CrudPermissionSchema = z.object({
  C: z.boolean().default(false),
  R: z.boolean().default(false),
  U: z.boolean().default(false),
  D: z.boolean().default(false)
}).strict();

// Схема прав доступа
const PermissionSchema = z.object({
  chat: CrudPermissionSchema.prefault({}),
  news: CrudPermissionSchema.prefault({}),
  settings: CrudPermissionSchema.prefault({}),
}).strict();

export const UpdatePermissionSchema = z.object({
  permission: PermissionSchema
}).strict();

// DTO-схема обычного пользователя
export const UserDtoSchema = UserCommonSchema.extend({
  permission: PermissionSchema.prefault({}),
});

// DTO-схема публичного списка всех пользователей
export const PublicUsersListSchema = z.array(UserDtoSchema);