import { Router } from 'express';
import {
  createCamera,
  deleteCamera,
  getCameraById,
  getCameras,
  updateCamera,
} from '../controllers/cameraController.js';

const router = Router();

router.route('/').get(getCameras).post(createCamera);
router.route('/:id').get(getCameraById).put(updateCamera).delete(deleteCamera);

export default router;
