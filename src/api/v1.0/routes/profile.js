import Router from "@koa/router";
import {
  getProfileCtrl,
  patchProfileCtrl
} from "../controllers/profileCtrl.js";
import { validateBody } from "../../../middlewares/validate.js";
import { UpdateProfileSchema } from "../../../modules/schemas/profile.schema.js";
import { uploadAvatar } from "../../../middlewares/upload/uploadProcessors.js";
import { requireAuth } from "../../../middlewares/requireAuth.js";

const router = new Router();

router.use(requireAuth);

router.get('/profile', getProfileCtrl);
router.patch(
  '/profile',
  uploadAvatar,
  validateBody(UpdateProfileSchema),
  patchProfileCtrl
);

export default router;