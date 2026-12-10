import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { resolveBusiness } from '../../middleware/resolveBusiness.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import {
  createCustomerSchema,
  customerIdParamsSchema,
  listCustomersSchema,
  updateCustomerSchema,
} from './customers.schema.js';
import * as customersController from './customers.controller.js';

const router = Router();

router.use(authenticate, resolveBusiness, authorize(PERMISSIONS.CUSTOMERS_MANAGE));

router.get('/', validate(listCustomersSchema), customersController.listCustomers);
router.post('/', validate(createCustomerSchema), customersController.createCustomer);
router.get('/:id', validate(customerIdParamsSchema), customersController.getCustomerById);
router.patch('/:id', validate(updateCustomerSchema), customersController.updateCustomer);
router.get(
  '/:id/activity',
  validate(customerIdParamsSchema),
  customersController.getCustomerActivity
);

export default router;
