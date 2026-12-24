import { jsonUsersStore } from "../../../db/createJsonStore.js";
import { UserDtoSchema, PublicUsersListSchema } from "../../../modules/schemas/common/user.schema.js";
import { patchUser, deleteUser } from "../../../services/userService.js";

export async function getUsersCtrl(ctx, next) {
  const rawUsers = await jsonUsersStore.getStore();
  const safeUsers = PublicUsersListSchema.parse(rawUsers);

  const totalCount = safeUsers.length; // Общее количество пользователей в БД

  ctx.status = 200;
  ctx.body = {
    data: safeUsers,
    meta: {
      total: totalCount,
      limit: 10,
      page: 1
    }
  };

  console.log("[GET USERS]");
}

export async function patchUserCtrl(ctx, next) {
  const permission = ctx.request.body; // { premission: {...} }
  const userId = ctx.state.params.id;

  const patchedUser = await patchUser(userId, permission);

  ctx.status = 200;
  ctx.body = UserDtoSchema.parse(patchedUser);

  console.log("[PATCH USER]");
}

export async function deleteUserCtrl(ctx, next) {
  const targetUserId = ctx.state.params.id;

  await deleteUser(targetUserId);

  ctx.status = 200;
  ctx.body = {
    message: 'Пользователь успешно удален.'
  };

  console.log("[DELETE USER]");
}