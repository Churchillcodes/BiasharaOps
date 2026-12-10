import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { resolveBusiness } from '../../middleware/resolveBusiness.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import {
  createUserSchema,
  listUsersSchema,
  updateUserSchema,
  updateUserStatusSchema,
  userIdParamsSchema,
} from './users.schema.js';
import * as usersController from './users.controller.js';

const router = Router();

router.use(authenticate, resolveBusiness, authorize(PERMISSIONS.USERS_MANAGE));

router.get('/', validate(listUsersSchema), usersController.listUsers);
router.post('/', validate(createUserSchema), usersController.createUser);
router.get('/:id', validate(userIdParamsSchema), usersController.getUserById);
router.patch('/:id', validate(updateUserSchema), usersController.updateUser);
router.patch('/:id/status', validate(updateUserStatusSchema), usersController.updateUserStatus);

export default router;
