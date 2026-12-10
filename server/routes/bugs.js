import { Router } from 'express';
import {
  createBug,
  deleteBug,
  getBugById,
  getBugs,
  updateBug,
} from '../controllers/bugController.js';
import requireDb from '../middleware/requireDb.js';

const router = Router();

router.use(requireDb);

router.route('/').get(getBugs).post(createBug);
router.route('/:id').get(getBugById).put(updateBug).delete(deleteBug);

export default router;
