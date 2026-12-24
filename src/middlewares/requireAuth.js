import { JWT_CONFIG } from '../config/jwt.config.js';
import { verifyJwt } from '../services/utils/jwt.js';
import { getRefreshCookie, clearRefreshCookie } from '../services/helpers/authCookies.js';

export async function requireAuth(ctx, next) {
  const authHeader = ctx.headers.authorization;

  // Проверяем наличие заголовка и префикса "Bearer "
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    ctx.throw(401, 'Отсутствует или неверный формат токена доступа', { code: 'UNAUTHORIZED' });
  }

  // Получаем чистую строку токена
  const token = authHeader.split(' ')[1];

  let decodedPayload;
  try {
    // Проверяем цифровую подпись и срок годности токена
    decodedPayload = verifyJwt(token, JWT_CONFIG.access.secret);
  } catch (err) {
    ctx.throw(401, 'Недействительный или истекший access-токен', { code: 'UNAUTHORIZED' });
  }

  if (decodedPayload.type !== 'access') {
    ctx.throw(401, 'Передан некорректный тип токена', { code: 'UNAUTHORIZED' });
  }

  // Сохраняем расшифрованные данные пользователя в контекст запроса
  ctx.state.user = decodedPayload;
  await next();
}

export async function requireRefreshToken(ctx, next) {
  const refreshToken = getRefreshCookie(ctx);
  if (!refreshToken) {
    ctx.throw(401, 'Отсутствует токен обновления', { code: 'UNAUTHORIZED' });
  }

  let decodedPayload
  try {
    decodedPayload = verifyJwt(refreshToken, JWT_CONFIG.refresh.secret);
  } catch (err) {
    // Если токен подделан или протух, чистим куку в браузере
    clearRefreshCookie(ctx);
    ctx.throw(401, 'Недействительный или просроченный токен обновления', { code: 'UNAUTHORIZED' });
  }

  if (decodedPayload.type !== 'refresh') {
    clearRefreshCookie(ctx);
    ctx.throw(401, 'Передан некорректный тип токена', { code: 'UNAUTHORIZED' });
  }

  ctx.state.refreshToken = refreshToken;
  ctx.state.refreshPayload = decodedPayload;
  await next();
}