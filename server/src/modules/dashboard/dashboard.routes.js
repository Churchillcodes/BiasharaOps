import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { resolveBusiness } from '../../middleware/resolveBusiness.js';
import { authorize } from '../../middleware/authorize.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import * as dashboardController from './dashboard.controller.js';

const router = Router();

router.use(authenticate, resolveBusiness);

router.get('/summary', authorize(PERMISSIONS.DASHBOARD_VIEW), dashboardController.getSummary);

export default router;
