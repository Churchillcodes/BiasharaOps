import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { resolveBusiness } from '../../middleware/resolveBusiness.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import {
  createSaleSchema,
  listSalesSchema,
  saleIdParamsSchema,
  updateSaleSchema,
} from './sales.schema.js';
import * as salesController from './sales.controller.js';

const router = Router();

router.use(authenticate, resolveBusiness, authorize(PERMISSIONS.SALES_MANAGE));

router.get('/', validate(listSalesSchema), salesController.listSales);
router.post('/', validate(createSaleSchema), salesController.createSale);
router.get('/:id', validate(saleIdParamsSchema), salesController.getSaleById);
router.patch('/:id', validate(updateSaleSchema), salesController.updateSale);
router.post('/:id/complete', validate(saleIdParamsSchema), salesController.completeSale);
router.post('/:id/cancel', validate(saleIdParamsSchema), salesController.cancelSale);

export default router;
