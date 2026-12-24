import crypto from 'node:crypto';
import { jsonUsersStore } from '../../../db/createJsonStore.js';
import { createAuthSession, rotateAuthSession, revokeAuthSession } from '../../../services/authServices.js';
import { getUser, createRegisteredUser, deleteUser } from "../../../services/userService.js";
import { verifyPassword, hashPassword } from '../../../services/utils/password.js';
import { getRefreshCookie, setRefreshCookie, clearRefreshCookie } from '../../../services/helpers/authCookies.js';
import { UserDbSchema } from '../../../modules/schemas/db/user.db.schema.js';
import { getClientMeta } from '../../../services/helpers/meta.js';

export async function loginCtrl(ctx, next) {
  const { username, password } = ctx.request.body;

  const meta = { ...getClientMeta(ctx), oldRefreshToken: getRefreshCookie(ctx) };

  const user = await getUser({ username });

  if (!user) {
    ctx.throw(401, 'Неверный логин или пароль', { code: 'UNAUTHORIZED' });
  }

  const passwordIsValid = await verifyPassword(password, user.passwordHash);

  if (!passwordIsValid) {
    ctx.throw(401, "Неверный логин или пароль", { code: 'UNAUTHORIZED' });
  }

  const newSession = await createAuthSession(user, meta);

  setRefreshCookie(ctx, newSession.refreshToken);

  ctx.status = 200;
  ctx.body = newSession.authUserDto;

  console.log("[POST LOGIN]");
}

export async function registerCtrl(ctx, next) {
  const { username, firstName, surName, middleName, password } = ctx.request.body;

  const passwordHash = await hashPassword(password);

  const newUser = UserDbSchema.parse({
    id: crypto.randomUUID(),
    username,
    firstName,
    surName,
    middleName,
    passwordHash
  });

  await createRegisteredUser(newUser);

  const meta = { ...getClientMeta(ctx), oldRefreshToken: getRefreshCookie(ctx) };

  let newSession;
  try {
    newSession = await createAuthSession(newUser, meta);
  } catch (err) {
    console.error('[REGISTER_SESSION_ERROR]:', err);
    try {
      await deleteUser(newUser.id);
    } catch (rollbackErr) {
      console.error('Не удалось удалить пользователя', newUser.id, rollbackErr);
    }
    ctx.throw(500, "Не удалось завершить регистрацию. Попробуйте позже", { code: 'REGISTRATION_FAILED' });
  }

  setRefreshCookie(ctx, newSession.refreshToken);

  ctx.status = 201;
  ctx.body = newSession.authUserDto;

  console.log("[POST REGISTRATION]");
}

export async function refreshTokenCtrl(ctx, next) {
  const { refreshToken, refreshPayload } = ctx.state;
  const targetUserId = refreshPayload.sub;

  const user = await getUser({ id: targetUserId });

  if (!user) {
    clearRefreshCookie(ctx);
    ctx.throw(401, 'Пользователь не авторизован', { code: 'UNAUTHORIZED' });
  }

  const meta = getClientMeta(ctx);

  let sessionData;
  try {
    sessionData = await rotateAuthSession(refreshToken, user, meta);
  } catch (err) {
    if (err instanceof AppError && err.status === 401) {
      clearRefreshCookie(ctx);
    }
    throw err;
  }

  setRefreshCookie(ctx, sessionData.refreshToken);

  ctx.status = 200;
  ctx.body = sessionData.authUserDto;

  console.log("[POST REFRESH_TOKEN]");
}

export async function logoutCtrl(ctx, next) {
  const refreshToken = getRefreshCookie(ctx);

  if (refreshToken) {
    // Удаляем сессию из БД по хешу (даже если токен просрочен)
    await revokeAuthSession(refreshToken);
  }

  // Очищаем куки с refresh-токеном
  clearRefreshCookie(ctx);

  ctx.status = 204;

  console.log("[POST LOGOUT]");
}