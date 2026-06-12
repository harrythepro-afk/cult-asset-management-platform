import { Router } from 'express';
import { IssueController } from '../controllers/issue.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validation.middleware';
import { uuidParamSchema } from '../validators/common.validator';
import { issueAssetSchema } from '../validators/issue.validator';

const router = Router();
const controller = new IssueController();

router.use(authMiddleware);

router.get('/', requirePermission('issue', 'read'), controller.getIssues);
router.get('/:id', requirePermission('issue', 'read'), validate(uuidParamSchema), controller.getIssueById);
router.post('/', requirePermission('issue', 'create'), validate(issueAssetSchema), controller.issueAsset);

export default router;
