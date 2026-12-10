import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { resolveBusiness } from '../../middleware/resolveBusiness.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { salesReportSchema } from './reports.schema.js';
import * as reportsController from './reports.controller.js';

const router = Router();

router.use(authenticate, resolveBusiness, authorize(PERMISSIONS.REPORTS_VIEW));

router.get('/sales', validate(salesReportSchema), reportsController.getSalesReport);
router.get('/inventory', reportsController.getInventoryReport);

export default router;
