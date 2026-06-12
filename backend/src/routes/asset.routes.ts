import { Router } from 'express';
import { AssetController } from '../controllers/asset.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validation.middleware';
import { uuidParamSchema } from '../validators/common.validator';
import { createAssetSchema, updateAssetSchema } from '../validators/asset.validator';

const router = Router();
const controller = new AssetController();

router.use(authMiddleware);

router.get('/', requirePermission('asset', 'read'), controller.getAssets);
router.get('/tag/:tag', requirePermission('asset', 'read'), controller.getAssetByTag);
router.get('/:id', requirePermission('asset', 'read'), validate(uuidParamSchema), controller.getAssetById);
router.post('/', requirePermission('asset', 'create'), validate(createAssetSchema), controller.createAsset);
router.put('/:id', requirePermission('asset', 'update'), validate(uuidParamSchema), validate(updateAssetSchema), controller.updateAsset);
router.delete('/:id', requirePermission('asset', 'delete'), validate(uuidParamSchema), controller.deleteAsset);

export default router;
