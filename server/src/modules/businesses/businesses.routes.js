import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { resolveBusiness } from '../../middleware/resolveBusiness.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { updateSettingsSchema } from './businesses.schema.js';
import * as businessesController from './businesses.controller.js';

const router = Router();

router.use(authenticate, resolveBusiness, authorize(PERMISSIONS.SETTINGS_MANAGE));

router.get('/', businessesController.getSettings);
router.patch('/', validate(updateSettingsSchema), businessesController.updateSettings);

export default router;
