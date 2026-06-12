import { Router } from 'express';
import { ReturnController } from '../controllers/return.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validation.middleware';
import { uuidParamSchema } from '../validators/common.validator';
import { returnAssetSchema } from '../validators/return.validator';
import { z } from 'zod';

const router = Router();
const controller = new ReturnController();

router.use(authMiddleware);

router.get('/', requirePermission('return', 'read'), controller.getReturns);
router.get('/:id', requirePermission('return', 'read'), validate(uuidParamSchema), controller.getReturnById);

// Return an asset for a specific issue ID
const issueIdParamSchema = z.object({
  params: z.object({
    issueId: z.string().uuid('Invalid issue ID format'),
  }),
});
router.post('/:issueId', requirePermission('return', 'create'), validate(issueIdParamSchema), validate(returnAssetSchema), controller.returnAsset);

export default router;
