export const getClientMeta = (ctx) => ({
  userAgent: ctx.get('user-agent') || 'Unknown',
  ip: ctx.ip || 'Unknown',
});