import { Router } from 'express';
import {
  createTestCase,
  deleteTestCase,
  getTestCaseById,
  getTestCases,
  updateTestCase,
} from '../controllers/testCaseController.js';
import requireDb from '../middleware/requireDb.js';

const router = Router();

router.use(requireDb);

router.route('/').get(getTestCases).post(createTestCase);
router.route('/:id').get(getTestCaseById).put(updateTestCase).delete(deleteTestCase);

export default router;
