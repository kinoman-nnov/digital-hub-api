import { env } from "../config/env.js";

const isProd = env.NODE_ENV === 'production';

export const COOKIE_CONFIG = Object.freeze({
  // secret: env.COOKIE_SECRET,
  refreshName: isProd ? '__Secure-refreshToken' : 'refreshToken', // __Host- для продакшена
  refreshOptions: Object.freeze({
    httpOnly: true,
    secure: isProd,
    sameSite: 'strict',
    path: `/api/${env.API_VERSION}/auth`,
    maxAge: env.JWT_REFRESH_EXPIRES_IN * 1000, // ms
  }),
});