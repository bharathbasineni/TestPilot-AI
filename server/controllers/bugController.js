import BugReport from '../models/BugReport.js';
import Project from '../models/Project.js';
import TestCase from '../models/TestCase.js';
import AppError from '../utils/AppError.js';
import { assertValidObjectId, escapeRegex } from '../utils/validators.js';

export async function getBugs(req, res) {
  const { projectId, severity, status, search } = req.query;
  const filter = {};

  if (projectId && projectId !== 'All') {
    assertValidObjectId(projectId, 'projectId');
    filter.projectId = projectId;
  }
  if (severity && severity !== 'All') {
    filter.severity = severity;
  }
  if (status && status !== 'All') {
    filter.status = status;
  }
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: regex }, { reproductionSteps: regex }];
  }

  const bugs = await BugReport.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: bugs.length, data: bugs });
}

export async function getBugById(req, res) {
  assertValidObjectId(req.params.id, 'bug report ID');
  const bug = await BugReport.findById(req.params.id);
  if (!bug) {
    throw new AppError('Bug report not found', 404);
  }
  res.status(200).json({ success: true, data: bug });
}

export async function createBug(req, res) {
  const { projectId, testCaseId, title, severity, status, reproductionSteps } = req.body;
  assertValidObjectId(projectId, 'projectId');

  const projectExists = await Project.exists({ _id: projectId });
  if (!projectExists) {
    throw new AppError('Referenced project not found', 404);
  }

  let normalizedTestCaseId = null;
  if (testCaseId) {
    assertValidObjectId(testCaseId, 'testCaseId');
    const tcExists = await TestCase.exists({ _id: testCaseId });
    if (!tcExists) {
      throw new AppError('Referenced test case not found', 404);
    }
    normalizedTestCaseId = testCaseId;
  }

  const bug = await BugReport.create({
    projectId,
    testCaseId: normalizedTestCaseId,
    title,
    severity,
    status,
    reproductionSteps,
  });

  res.status(201).json({ success: true, data: bug });
}

export async function updateBug(req, res) {
  assertValidObjectId(req.params.id, 'bug report ID');
  const { projectId, testCaseId, title, severity, status, reproductionSteps } = req.body;

  const updates = {};
  if (projectId !== undefined) {
    assertValidObjectId(projectId, 'projectId');
    const projectExists = await Project.exists({ _id: projectId });
    if (!projectExists) {
      throw new AppError('Referenced project not found', 404);
    }
    updates.projectId = projectId;
  }

  if (testCaseId !== undefined) {
    if (!testCaseId) {
      updates.testCaseId = null;
    } else {
      assertValidObjectId(testCaseId, 'testCaseId');
      const tcExists = await TestCase.exists({ _id: testCaseId });
      if (!tcExists) {
        throw new AppError('Referenced test case not found', 404);
      }
      updates.testCaseId = testCaseId;
    }
  }

  if (title !== undefined) updates.title = title;
  if (severity !== undefined) updates.severity = severity;
  if (status !== undefined) updates.status = status;
  if (reproductionSteps !== undefined) updates.reproductionSteps = reproductionSteps;

  const bug = await BugReport.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!bug) {
    throw new AppError('Bug report not found', 404);
  }

  res.status(200).json({ success: true, data: bug });
}

export async function deleteBug(req, res) {
  assertValidObjectId(req.params.id, 'bug report ID');
  const bug = await BugReport.findByIdAndDelete(req.params.id);

  if (!bug) {
    throw new AppError('Bug report not found', 404);
  }

  res.status(200).json({ success: true, data: bug });
}
