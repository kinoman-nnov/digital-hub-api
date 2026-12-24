import { config } from '../../config/index.js';

export function setRefreshCookie(ctx, token) {
  ctx.cookies.set(
    config.cookie.refreshName,
    token,
    config.cookie.refreshOptions
  );
}

export function getRefreshCookie(ctx) {
  return ctx.cookies.get(config.cookie.refreshName);
}

export function clearRefreshCookie(ctx) {
  // Передаем те же самые опции (path, secure, sameSite), обнуляя значение и maxAge
  ctx.cookies.set(config.cookie.refreshName, null, {
    ...config.cookie.refreshOptions,
    maxAge: 0,
  });
}