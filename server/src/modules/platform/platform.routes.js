import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import {
  businessIdParamsSchema,
  createBusinessSchema,
  createInitialAdminSchema,
  listAuditLogsSchema,
  listBusinessesSchema,
  updateBusinessSchema,
  updateBusinessStatusSchema,
} from './platform.schema.js';
import * as platformController from './platform.controller.js';

const router = Router();

router.use(authenticate, authorize(PERMISSIONS.PLATFORM_MANAGE));

router.get('/summary', platformController.getSummary);
router.get('/audit-logs', validate(listAuditLogsSchema), platformController.listAuditLogs);
router.get('/businesses', validate(listBusinessesSchema), platformController.listBusinesses);
router.post('/businesses', validate(createBusinessSchema), platformController.createBusiness);
router.get('/businesses/:id', validate(businessIdParamsSchema), platformController.getBusinessById);
router.patch('/businesses/:id', validate(updateBusinessSchema), platformController.updateBusiness);
router.patch(
  '/businesses/:id/status',
  validate(updateBusinessStatusSchema),
  platformController.updateBusinessStatus
);
router.post(
  '/businesses/:id/admin',
  validate(createInitialAdminSchema),
  platformController.createInitialAdmin
);

export default router;
