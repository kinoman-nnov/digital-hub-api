import crypto from "node:crypto";
import { jsonSessionsStore } from "../db/createJsonStore.js";
import { AuthUserDtoSchema } from "../modules/schemas/auth.schema.js";
import { SessionDbSchema } from "../modules/schemas/db/sessions.db.schema.js";
import { hashToken } from "./utils/jwt.js";
import { generateAuthTokens } from "./generateAuthTokens.js";
import { cleanup } from "./cleanupSessions.js";
import { AppError } from "./utils/AppError.js";

const removeUserSessions = (sessions, userId) => {
  const remaining = sessions.filter((s) => s.userId !== userId);
  return cleanup(remaining);
};

export async function createAuthSession(user, meta = {}) {
  const now = new Date();

  const {
    accessToken,
    accessTokenExpiredAt,
    refreshToken,
    refreshTokenExpiredAt,
    refreshJti
  } = generateAuthTokens(user);

  const oldTokenHash = meta.oldRefreshToken
    ? hashToken(meta.oldRefreshToken)
    : null;

  const newSession = SessionDbSchema.parse({
    id: crypto.randomUUID(),
    jti: refreshJti,
    userId: user.id,
    tokenHash: hashToken(refreshToken),
    userAgent: meta.userAgent,
    ip: meta.ip,
    isRevoked: false,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(refreshTokenExpiredAt).toISOString()
  });

  await jsonSessionsStore.mutate((sessions) => {
    const activeSessions = cleanup(sessions, {
      userId: user.id,
      oldTokenHash
    });
    activeSessions.push(newSession);
    return activeSessions;
  });

  return {
    refreshToken,
    authUserDto: AuthUserDtoSchema.parse({
      ...user,
      accessToken,
      accessTokenExpiredAt
    })
  };
}

export async function rotateAuthSession(refreshToken, user, meta) {
  if (!refreshToken) return;

  const targetTokenHash = hashToken(refreshToken);
  const now = Date.now();
  let authFailure = null;
  let newSessionData = null;

  await jsonSessionsStore.mutate((sessions) => {
    const targetSession = sessions.find(s => s.tokenHash === targetTokenHash);

    // Сессия не найдена в базе
    if (!targetSession) {
      throw AppError.unauthorized('Сессия не найдена', 'SESSION_NOT_FOUND');
    }

    // Срок действия сессии в БД истёк
    if (Date.parse(targetSession.expiresAt) <= now) {
      throw AppError.unauthorized('Срок действия сессии истёк', 'SESSION_EXPIRED');
    }

    // Reuse Detection: пришел токен, который уже был отозван -> компрометация!
    if (targetSession.isRevoked) {
      // Удаляем ВСЕ сессии этого пользователя и чистим истекшие
      authFailure = AppError.unauthorized('Обнаружено повторное использование токена', 'TOKEN_REUSED');
      return removeUserSessions(sessions, targetSession.userId);
    }

    const {
      accessToken,
      accessTokenExpiredAt,
      refreshToken: newRefreshToken,
      refreshTokenExpiredAt,
      refreshJti
    } = generateAuthTokens(user);

    const newSession = SessionDbSchema.parse({
      id: crypto.randomUUID(),
      jti: refreshJti,
      userId: user.id,
      tokenHash: hashToken(newRefreshToken),
      userAgent: meta.userAgent,
      ip: meta.ip,
      isRevoked: false,
      createdAt: new Date(now).toISOString(),
      updatedAt: new Date(now).toISOString(),
      expiresAt: new Date(refreshTokenExpiredAt).toISOString()
    });

    newSessionData = {
      refreshToken: newRefreshToken,
      authUserDto: AuthUserDtoSchema.parse({
        ...user,
        accessToken,
        accessTokenExpiredAt
      })
    };

    const updatedSessions = cleanup(sessions, {
      userId: user.id,
      oldTokenHash: targetTokenHash
    });

    updatedSessions.push(newSession);
    return updatedSessions;
  });

  // Если сработал Reuse Detection, выбрасываем ошибку после удаления скомпрометированных сессий
  if (authFailure) {
    throw authFailure;
  }

  return newSessionData;
}

export async function revokeAuthSession(refreshToken) {
  if (!refreshToken) return;

  const targetTokenHash = hashToken(refreshToken);

  await jsonSessionsStore.mutate((sessions) => {
    return cleanup(sessions, { oldTokenHash: targetTokenHash });
  });
}

// удаление юзера, смена пароля, logout-all)
export async function revokeAllUserSessions(userId) {
  if (!userId) return;

  await jsonSessionsStore.mutate((sessions) => {
    return removeUserSessions(sessions, userId);
  });
}