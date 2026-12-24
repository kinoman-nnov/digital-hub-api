import { getUser, patchUser } from "../../../services/userService.js";
import { hashPassword, verifyPassword } from "../../../services/utils/password.js";
import { deleteFileByPublicUrl } from "../../../services/fileService.js";
import { UserDtoSchema } from "../../../modules/schemas/common/user.schema.js";

export async function getProfileCtrl(ctx, next) {
  const decodedPayload = ctx.state.user; // получаем из токена доступа
  const userId = decodedPayload.sub;

  const targetUser = await getUser({ id: userId });

  if (!targetUser) {
    ctx.throw(404, 'Пользователь не найден', { code: 'NOT_FOUND' });
  }

  ctx.status = 200;
  ctx.body = UserDtoSchema.parse(targetUser);

  console.log("[GET PROFILE]");
}

export async function patchProfileCtrl(ctx, next) {
  const { oldPassword, newPassword, ...profileFields } = ctx.request.body;
  const avatar = ctx.file;

  const decodedPayload = ctx.state.user; // получаем из токена доступа
  const userId = decodedPayload.sub;

  if (Object.keys(profileFields).length === 0 && !oldPassword && !avatar) {
    ctx.throw(400, 'Нет данных для обновления', { code: 'BAD_REQUEST' });
  }

  const targetUser = await getUser({ id: userId });

  if (!targetUser) {
    ctx.throw(404, 'Пользователь не найден', { code: 'NOT_FOUND' });
  }
  const updates = { ...profileFields };

  if (newPassword) {
    const oldPasswordIsValid = await verifyPassword(oldPassword, targetUser.passwordHash);
    if (!oldPasswordIsValid) {
      ctx.throw(400, 'Неверный текущий пароль', { code: 'BAD_REQUEST' });
    }
    updates.passwordHash = await hashPassword(newPassword);
  }

  const oldAvatarUrl = targetUser.avatar;
  if (avatar) {
    updates.avatar = avatar.publicUrl;
  }

  const patchedUser = await patchUser(userId, updates);

  if (avatar && oldAvatarUrl && oldAvatarUrl !== avatar.publicUrl) {
    await deleteFileByPublicUrl(oldAvatarUrl);
  }

  ctx.status = 200;
  ctx.body = UserDtoSchema.parse(patchedUser);

  console.log("[PATCH PROFILE]");
}