export function errorHandler() {
  return async (ctx, next) => {
    try {
      await next();
    } catch (err) {
      const isProduction = process.env.NODE_ENV === 'production';

      if (err.name === 'ZodError') {
        const message = err.issues
          .map((i) => `${i.path.join('.')}: ${i.message}`)
          .join('; ');

        if (!isProduction) console.error(err);

        ctx.status = 422;
        ctx.body = { error: 'UNPROCESSABLE_ENTITY', message };
        return;
      }

      // ошибки бизнес-логики (ошибки выброшенные AppError и Koa)
      if (err.isOperational || err.expose) {

        if (!isProduction) console.error(err);
        
        ctx.status = err.status || 400;
        ctx.body = {
          error: err.code || 'API_ERROR',
          message: err.message,
        };
        return;
      }

      ctx.status = 500;

      console.error('[GLOBAL ERROR]', err);
      ctx.app.emit('error', err, ctx);

      ctx.body = {
        error: 'INTERNAL_SERVER_ERROR',
        message: isProduction
          ? 'An unexpected error occurred on the server'
          : err.message,
      };
    }
  }
}