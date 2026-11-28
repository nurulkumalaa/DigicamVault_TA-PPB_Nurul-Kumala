import { Router } from 'express';
import {
  createPreset,
  deletePreset,
  getPresetById,
  getPresets,
  updatePreset,
} from '../controllers/presetController.js';

const router = Router();

router.route('/').get(getPresets).post(createPreset);
router.route('/:id').get(getPresetById).put(updatePreset).delete(deletePreset);

export default router;
