import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { resolveBusiness } from '../../middleware/resolveBusiness.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import {
  createProductSchema,
  listProductsSchema,
  productIdParamsSchema,
  updateProductSchema,
} from './products.schema.js';
import * as productsController from './products.controller.js';

const router = Router();

router.use(authenticate, resolveBusiness);

router.get(
  '/',
  authorize(PERMISSIONS.PRODUCTS_VIEW),
  validate(listProductsSchema),
  productsController.listProducts
);
router.post(
  '/',
  authorize(PERMISSIONS.PRODUCTS_MANAGE),
  validate(createProductSchema),
  productsController.createProduct
);
router.get(
  '/:id',
  authorize(PERMISSIONS.PRODUCTS_VIEW),
  validate(productIdParamsSchema),
  productsController.getProductById
);
router.patch(
  '/:id',
  authorize(PERMISSIONS.PRODUCTS_MANAGE),
  validate(updateProductSchema),
  productsController.updateProduct
);

export default router;
