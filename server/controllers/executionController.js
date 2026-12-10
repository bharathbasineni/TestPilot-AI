import TestCase from '../models/TestCase.js';
import TestExecution from '../models/TestExecution.js';
import AppError from '../utils/AppError.js';
import { assertValidObjectId, escapeRegex } from '../utils/validators.js';

export async function getExecutions(req, res) {
  const { projectId, testCaseId, status, search } = req.query;
  const filter = {};

  if (projectId && projectId !== 'All') {
    assertValidObjectId(projectId, 'projectId');
    filter.projectId = projectId;
  }
  if (testCaseId) {
    assertValidObjectId(testCaseId, 'testCaseId');
    filter.testCaseId = testCaseId;
  }
  if (status && status !== 'All') {
    filter.status = status;
  }
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ environment: regex }, { executedBy: regex }, { notes: regex }];
  }

  const executions = await TestExecution.find(filter).sort({ executedAt: -1 });
  res.status(200).json({ success: true, count: executions.length, data: executions });
}

export async function createExecution(req, res) {
  const { testCaseId, status, environment, executedBy, notes } = req.body;
  assertValidObjectId(testCaseId, 'testCaseId');

  const testCase = await TestCase.findById(testCaseId);
  if (!testCase) {
    throw new AppError('Referenced test case not found', 404);
  }

  const execution = await TestExecution.create({
    testCaseId: testCase._id,
    projectId: testCase.projectId,
    status,
    environment,
    executedBy,
    notes,
    executedAt: new Date(),
  });

  // Update the test case's latest execution status
  testCase.lastStatus = execution.status;
  await testCase.save();

  res.status(201).json({ success: true, data: execution });
}
