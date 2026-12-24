import Router from "@koa/router";
import {
  getUsersCtrl,
  patchUserCtrl,
  deleteUserCtrl
} from "../controllers/usersCtrl.js";
import { validate, validateParams } from "../../../middlewares/validate.js";
import { UserIdParamsSchema, UpdatePermissionSchema } from "../../../modules/schemas/common/user.schema.js";
import { requireAuth } from "../../../middlewares/requireAuth.js";

const router = new Router();

router.use(requireAuth);

router.get('/users', getUsersCtrl);
router.patch(
  '/users/:id/permission',
  validate({
    params: UserIdParamsSchema,
    body: UpdatePermissionSchema,
  }),
  patchUserCtrl
);
router.delete('/users/:id', validateParams(UserIdParamsSchema), deleteUserCtrl);

export default router;