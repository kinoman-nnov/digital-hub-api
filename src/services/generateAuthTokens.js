import { config } from '../config/index.js';
import { signJwt } from './utils/jwt.js';

export function generateAuthTokens(user) {
  const accessTtl = config.jwt.access.expiresIn;   // 900 (сек)
  const refreshTtl = config.jwt.refresh.expiresIn; // 604800 (сек)

  // Генерируем jti для refresh токена для БД сессий,
  // для access токена jti создается внутри signJwt
  const refreshJti = crypto.randomUUID();

  // payload для Access-токена
  const accessPayload = {
    sub: String(user.id),
    role: user.role,
    type: 'access',
  };

  // payload для Refresh-токена
  const refreshPayload = {
    sub: String(user.id),
    jti: refreshJti,
    type: 'refresh',
  };

  // Подписываем оба токена
  const accessToken = signJwt(
    accessPayload,
    config.jwt.access.secret,
    accessTtl
  );

  const refreshToken = signJwt(
    refreshPayload,
    config.jwt.refresh.secret,
    refreshTtl
  );

  const nowMs = Date.now();

  return {
    accessToken,
    accessTokenExpiredAt: nowMs + accessTtl * 1000, // ms
    refreshToken,
    refreshTokenExpiredAt: nowMs + refreshTtl * 1000, // ms
    refreshJti
  }
}