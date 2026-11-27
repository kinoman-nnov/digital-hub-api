export const validateBody = (schema) => async (ctx, next) => {

  ctx.request.body = schema.parse(ctx.request.body);
  await next();
};

export const validateParams = (schema) => async (ctx, next) => {

  ctx.state.params = schema.parse(ctx.params);
  await next();
};