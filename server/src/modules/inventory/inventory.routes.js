import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { resolveBusiness } from '../../middleware/resolveBusiness.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import {
  listLowStockSchema,
  listMovementsSchema,
  recordMovementSchema,
} from './inventory.schema.js';
import * as inventoryController from './inventory.controller.js';

const router = Router();

router.use(authenticate, resolveBusiness);

router.get(
  '/movements',
  authorize(PERMISSIONS.INVENTORY_VIEW),
  validate(listMovementsSchema),
  inventoryController.listMovements
);
router.post(
  '/movements',
  authorize(PERMISSIONS.INVENTORY_RECORD),
  validate(recordMovementSchema),
  inventoryController.recordMovement
);
router.get(
  '/low-stock',
  authorize(PERMISSIONS.INVENTORY_VIEW),
  validate(listLowStockSchema),
  inventoryController.listLowStock
);

export default router;
