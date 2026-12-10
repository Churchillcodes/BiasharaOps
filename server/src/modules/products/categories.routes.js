import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { resolveBusiness } from '../../middleware/resolveBusiness.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import {
  createCategorySchema,
  listCategoriesSchema,
  updateCategorySchema,
} from './products.schema.js';
import * as productsController from './products.controller.js';

const router = Router();

router.use(authenticate, resolveBusiness);

router.get(
  '/',
  authorize(PERMISSIONS.PRODUCTS_VIEW),
  validate(listCategoriesSchema),
  productsController.listCategories
);
router.post(
  '/',
  authorize(PERMISSIONS.PRODUCTS_MANAGE),
  validate(createCategorySchema),
  productsController.createCategory
);
router.patch(
  '/:id',
  authorize(PERMISSIONS.PRODUCTS_MANAGE),
  validate(updateCategorySchema),
  productsController.updateCategory
);

export default router;
