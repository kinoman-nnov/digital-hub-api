import { config } from "./config/index.js";

import path from 'node:path';

import Koa from 'koa';
import logger from "koa-logger";
import { bodyParser } from "@koa/bodyparser";
import { koaSwagger } from 'koa2-swagger-ui';
import serve from 'koa-static';

import swaggerDoc from './docs/swagger/v1.0/index.swagger.js';

import { router } from './api/v1.0/index.js';
import { errorHandler } from '../src/middlewares/errorHandler.js';

const app = new Koa();

app.use(errorHandler());
app.use(logger());

app.use(
  koaSwagger({
    routePrefix: '/swagger', // host at /swagger instead of default /docs
    swaggerOptions: { spec: swaggerDoc },
    persistAuthorization: true
  }),
);

app.use(bodyParser());

app.use(serve(path.join(config.paths.root, 'public')));

app.use(router.routes());
app.use(router.allowedMethods());

app.listen(config.port, () => console.log(`🚀 Server running on http://localhost:${config.port}`));


process.on('unhandledRejection', (reason) => {
  console.error('[UNHANDLED REJECTION]:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('[UNCAUGHT EXCEPTION]:', err);
  process.exit(1);
});