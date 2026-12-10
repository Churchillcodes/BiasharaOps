import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { resolveBusiness } from '../../middleware/resolveBusiness.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import {
  createInquirySchema,
  inquiryIdParamsSchema,
  listInquiriesSchema,
  updateInquirySchema,
} from './inquiries.schema.js';
import * as inquiriesController from './inquiries.controller.js';

const router = Router();

router.use(authenticate, resolveBusiness, authorize(PERMISSIONS.INQUIRIES_MANAGE));

router.get('/', validate(listInquiriesSchema), inquiriesController.listInquiries);
router.post('/', validate(createInquirySchema), inquiriesController.createInquiry);
router.get('/:id', validate(inquiryIdParamsSchema), inquiriesController.getInquiryById);
router.patch('/:id', validate(updateInquirySchema), inquiriesController.updateInquiry);
router.post('/:id/convert', validate(inquiryIdParamsSchema), inquiriesController.convertInquiry);

export default router;
