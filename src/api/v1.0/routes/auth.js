import Router from "@koa/router";
import { loginCtrl, registerCtrl, refreshTokenCtrl, logoutCtrl } from '../controllers/authCtrl.js';
import { validateBody } from '../../../middlewares/validate.js';
import { LoginUserSchema, RegisterUserSchema } from '../../../modules/schemas/auth.schema.js';
import { requireRefreshToken } from "../../../middlewares/requireAuth.js";

const router = new Router();

router.post('/login', validateBody(LoginUserSchema), loginCtrl);
router.post('/registration', validateBody(RegisterUserSchema), registerCtrl);
router.post('/refresh-token', requireRefreshToken, refreshTokenCtrl);
router.post('/logout', logoutCtrl);

export default router;