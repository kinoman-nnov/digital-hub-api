import crypto from 'node:crypto';
import { createJsonStore } from '../../../db/jsonStore.js';
import { hashToken } from '../../../services/utils/jwt.js';
import { generateAuthTokens } from '../../../services/utils/generateAuthTokens.js';
import { verifyPassword, hashPassword } from '../../../services/utils/password.js';
import { setRefreshCookie } from '../../../services/utils/authCookies.js';
import { AuthUserDtoSchema } from '../../../modules/schemas/auth.schema.js';
import { UserDbSchema } from '../../../modules/schemas/db/user.db.schema.js';
import { SessionDbSchema } from '../../../modules/schemas/db/sessions.db.schema.js';

import { PATHS_CONFIG } from '../../../config/paths.js';

const usersDb = PATHS_CONFIG.db.users;
const sesionsDb = PATHS_CONFIG.db.sessions;

const jsonUsersStore = createJsonStore(usersDb);
const jsonSessionsStore = createJsonStore(usersDb);

export async function login(ctx, next) {
  const { username, password } = ctx.request.body;

  const meta = {
    userAgent: ctx.get('user-agent') || 'Unknown',
    ip: ctx.ip || 'Unknown',
  };

  // const users = await readJson(usersDb);
  const users = await jsonUsersStore.getStore();

  const user = users.find(item => item.username === username);

  if (!user) {
    ctx.throw(401, 'Неверный логин или пароль', { code: 'UNAUTHORIZED' });
  }

  const passwordIsValid = await verifyPassword(password, user.passwordHash);

  if (!passwordIsValid) {
    ctx.throw(401, "Неверный логин или пароль", { code: 'UNAUTHORIZED' });
  }

  const {
    accessToken,
    accessTokenExpiredAt,
    refreshToken,
    refreshTokenExpiredAt,
    refreshJti
  } = generateAuthTokens(user);

  // const sessions = await readJson(sesionsDb);

  const tokenHash = hashToken(refreshToken);
  const newSession = SessionDbSchema.parse({
    jti: refreshJti,
    userId: String(user.id),
    tokenHash,
    userAgent: meta.userAgent,
    ip: meta.ip,
    expiresAt: new Date(refreshTokenExpiredAt).toISOString()
  });

  const handler = (data) => {
    return data.push(newSession);
  }

  // sessions.push(newSession);
  // await writeJson(sesionsDb, sessions);
  await jsonSessionsStore.mutate(handler);

  setRefreshCookie(ctx, refreshToken);

  const userResponse = AuthUserDtoSchema.parse({
    ...user,
    accessToken,
    accessTokenExpiredAt
  });

  ctx.status = 200;
  ctx.body = userResponse;

  console.log("[POST LOGIN]");
}

export async function register(ctx, next) {
  //   const { username, firstName, surName, middleName, password } = ctx.request.body;

  //   if (!username || !password) {
  //     ctx.throw(400, "Заполните обязательные поля username и пароль", { code: 'BAD_REQUEST' });
  //   }

  //   const users = await readJson(usersDb);

  //   // Проверка на дубликат
  //   const isExists = users.some(user => user.username == username);

  //   if (isExists) {
  //     ctx.throw(409, "Пользователь с таким username уже существует", { code: 'CONFLICT' });
  //   }

  //   const hash = await hashPassword(password);

  //   const newUser = UserDbSchema.parse({
  //     id: crypto.randomUUID(),
  //     username,
  //     firstName,
  //     surName,
  //     middleName,
  //     passwordHash: hash
  //   });

  //   //>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
  //   // добавить в очередь записи
  //   users.push(newUser);

  //   const usersUpdated = await writeJson(usersDb, users);
  //   //>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>

  //   const { accessToken, accessTokenExpiredAt } = generateAuthTokens(newUser);

  //   const userResponse = AuthUserDtoSchema.parse({
  //     ...newUser,
  //     accessToken,
  //     accessTokenExpiredAt
  //   });

  ctx.status = 201;
  ctx.body = userResponse;

  console.log("[POST REGISTRATION]");
}

export async function refreshToken(ctx, next) {

  ctx.status = 200;
  ctx.body = {
    id: "60c72b2f9b1d8b001558f65a",
    username: 'John_Doe',
    firstName: 'Иван',
    surName: 'Иванов',
    middleName: 'Иванович',
    image: '/storage/img/default.png',
    permission: {
      chat: { C: true, R: true, U: true, D: true },
      news: { C: true, R: true, U: true, D: true },
      settings: { C: true, R: true, U: true, D: true }
    },
    accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NDIsImV4cCI6MTc5MzI4MDkwMH0.signature_here',
    accessTokenExpiredAt: 1793280900000
  };

  console.log("[POST REFRESH_TOKEN]");
}