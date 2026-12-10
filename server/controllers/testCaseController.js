import Project from '../models/Project.js';
import TestCase from '../models/TestCase.js';
import TestExecution from '../models/TestExecution.js';
import AppError from '../utils/AppError.js';
import { assertValidObjectId, escapeRegex } from '../utils/validators.js';

export async function getTestCases(req, res) {
  const { projectId, priority, status, search } = req.query;
  const filter = {};

  if (projectId && projectId !== 'All') {
    assertValidObjectId(projectId, 'projectId');
    filter.projectId = projectId;
  }
  if (priority && priority !== 'All') {
    filter.priority = priority;
  }
  if (status && status !== 'All') {
    filter.lastStatus = status;
  }
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: regex }, { description: regex }, { expectedResult: regex }];
  }

  const testCases = await TestCase.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: testCases.length, data: testCases });
}

export async function getTestCaseById(req, res) {
  assertValidObjectId(req.params.id, 'test case ID');
  const testCase = await TestCase.findById(req.params.id);
  if (!testCase) {
    throw new AppError('Test case not found', 404);
  }
  res.status(200).json({ success: true, data: testCase });
}

export async function createTestCase(req, res) {
  const { projectId, title, description, priority, expectedResult } = req.body;
  assertValidObjectId(projectId, 'projectId');

  const projectExists = await Project.exists({ _id: projectId });
  if (!projectExists) {
    throw new AppError('Referenced project not found', 404);
  }

  const testCase = await TestCase.create({
    projectId,
    title,
    description,
    priority,
    expectedResult,
  });

  res.status(201).json({ success: true, data: testCase });
}

export async function updateTestCase(req, res) {
  assertValidObjectId(req.params.id, 'test case ID');
  const { projectId, title, description, priority, expectedResult, lastStatus } = req.body;

  if (projectId !== undefined) {
    assertValidObjectId(projectId, 'projectId');
    const projectExists = await Project.exists({ _id: projectId });
    if (!projectExists) {
      throw new AppError('Referenced project not found', 404);
    }
  }

  const updates = {};
  if (projectId !== undefined) updates.projectId = projectId;
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (priority !== undefined) updates.priority = priority;
  if (expectedResult !== undefined) updates.expectedResult = expectedResult;
  if (lastStatus !== undefined) updates.lastStatus = lastStatus;

  const testCase = await TestCase.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!testCase) {
    throw new AppError('Test case not found', 404);
  }

  res.status(200).json({ success: true, data: testCase });
}

export async function deleteTestCase(req, res) {
  assertValidObjectId(req.params.id, 'test case ID');
  const testCase = await TestCase.findByIdAndDelete(req.params.id);

  if (!testCase) {
    throw new AppError('Test case not found', 404);
  }

  await TestExecution.deleteMany({ testCaseId: testCase._id });

  res.status(200).json({ success: true, data: testCase });
}
