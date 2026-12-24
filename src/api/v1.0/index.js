import Router from '@koa/router';
import authRoute from './routes/auth.js';
import usersRoute from './routes/users.js';
import profileRoute from './routes/profile.js';
import newsRoute from './routes/news.js';

const version = process.env.API_VERSION || 'v1.0';
const basePath = `/api/${version}`;

export const router = new Router({ prefix: basePath });

router.get('/', async (ctx) => {
  ctx.body = 'DIGITAL-HUB-API';
});

router.use('/auth', authRoute.routes()).use(authRoute.allowedMethods());
router.use(usersRoute.routes()).use(usersRoute.allowedMethods());
router.use(profileRoute.routes()).use(profileRoute.allowedMethods());
router.use('/news', newsRoute.routes()).use(newsRoute.allowedMethods());