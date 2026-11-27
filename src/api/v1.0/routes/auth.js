import Router from "@koa/router";
import { login, register, refreshToken } from '../controllers/authCtrl.js';
import { validateBody } from '../../../middlewares/validate.js';
import { LoginUserSchema, RegisterUserSchema } from '../../../modules/schemas/auth.schema.js';

const router = new Router();

router.post('/login', validateBody(LoginUserSchema), login);
router.post('/registration', validateBody(RegisterUserSchema), register);
router.post('/refresh-token', refreshToken);

export default router;