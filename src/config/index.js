import { env } from './env.js';
import { PATHS_CONFIG } from './paths.js';
import { JWT_CONFIG } from './jwt.config.js';
import { COOKIE_CONFIG } from './cookie.config.js';

export const config = Object.freeze({
  env: env.NODE_ENV,
  port: env.PORT,
  api: {
    version: env.API_VERSION,
    // baseUrl: env.API_BASE_URL,
  },
  paths: PATHS_CONFIG,
  jwt: JWT_CONFIG,
  cookie: COOKIE_CONFIG
});