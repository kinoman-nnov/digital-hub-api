const MAX_ACTIVE_SESSIONS_PER_USER = 5;
const MAX_REVOKED_SESSIONS_PER_USER = 10;

export const cleanup = (sessions, { userId = null, oldTokenHash = null } = {}) => {
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const otherUsersSessions = [];
  const targetUserActive = [];
  const targetUserRevoked = [];

  for (const s of sessions) {
    // Удаляем все истекшие сессии для всех пользователей
    if (Date.parse(s.expiresAt) <= now) continue;

    // Сессии других пользователей не трогаем
    if (userId && s.userId !== userId) {
      otherUsersSessions.push(s);
      continue;
    }

    // Обрабатываем старую сессию текущего устройства
    if (oldTokenHash && s.tokenHash === oldTokenHash) {
      targetUserRevoked.push({
        ...s,
        isRevoked: true,
        updatedAt: nowIso
      });
      continue;
    }

    if (s.isRevoked) {
      targetUserRevoked.push(s);
    } else {
      targetUserActive.push(s);
    }
  }

  if (userId && targetUserActive.length >= MAX_ACTIVE_SESSIONS_PER_USER) {
    // Сортируем от новых к старым
    targetUserActive.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    // Отрезаем лишние старые сессии
    targetUserActive.length = MAX_ACTIVE_SESSIONS_PER_USER - 1;
  }

  if (userId && targetUserRevoked.length > MAX_REVOKED_SESSIONS_PER_USER) {
    targetUserRevoked.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
    targetUserRevoked.length = MAX_REVOKED_SESSIONS_PER_USER;
  }

  return [
    ...otherUsersSessions,
    ...targetUserActive,
    ...targetUserRevoked
  ];
}