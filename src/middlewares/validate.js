export const validate = ({ params, body, query }) => async (ctx, next) => {
  if (params) {
    ctx.state.params = params.parse(ctx.params);
  }

  if (body) {
    ctx.request.body = body.parse(ctx.request.body);
  }

  if (query) {
    ctx.state.query = query.parse(ctx.query);
  }

  await next();
};

export const validateBody = (schema) => validate({ body: schema });
export const validateParams = (schema) => validate({ params: schema });
export const validateQuery = (schema) => validate({ query: schema });