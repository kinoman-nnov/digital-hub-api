import * as z from "zod";

import { UserDtoSchema } from "../common/user.schema.js";

export const UserDbSchema = UserDtoSchema.extend({
  passwordHash: z.string().min(10),
  role: z.string().default('user'),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date())
});