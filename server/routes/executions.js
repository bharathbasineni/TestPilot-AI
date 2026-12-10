import { Router } from 'express';
import { createExecution, getExecutions } from '../controllers/executionController.js';
import requireDb from '../middleware/requireDb.js';

const router = Router();

router.use(requireDb);

router.route('/').get(getExecutions).post(createExecution);

export default router;
