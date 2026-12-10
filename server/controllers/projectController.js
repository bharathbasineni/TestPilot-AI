import BugReport from '../models/BugReport.js';
import Project from '../models/Project.js';
import TestCase from '../models/TestCase.js';
import TestExecution from '../models/TestExecution.js';
import AppError from '../utils/AppError.js';
import { assertValidObjectId, escapeRegex } from '../utils/validators.js';

export async function getProjects(req, res) {
  const { status, search } = req.query;
  const filter = {};

  if (status && status !== 'All') {
    filter.status = status;
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: regex }, { key: regex }, { description: regex }];
  }

  const projects = await Project.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: projects.length, data: projects });
}

export async function getProjectById(req, res) {
  assertValidObjectId(req.params.id, 'project ID');
  const project = await Project.findById(req.params.id);
  if (!project) {
    throw new AppError('Project not found', 404);
  }
  res.status(200).json({ success: true, data: project });
}

export async function createProject(req, res) {
  const { key, name, description, owner, status } = req.body;
  const project = await Project.create({ key, name, description, owner, status });
  res.status(201).json({ success: true, data: project });
}

export async function updateProject(req, res) {
  assertValidObjectId(req.params.id, 'project ID');
  const { key, name, description, owner, status } = req.body;

  const project = await Project.findByIdAndUpdate(
    req.params.id,
    { key, name, description, owner, status },
    { new: true, runValidators: true }
  );

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  res.status(200).json({ success: true, data: project });
}

export async function deleteProject(req, res) {
  assertValidObjectId(req.params.id, 'project ID');
  const project = await Project.findByIdAndDelete(req.params.id);

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  // Cascade delete related test cases, executions, and bug reports
  await Promise.all([
    TestCase.deleteMany({ projectId: project._id }),
    TestExecution.deleteMany({ projectId: project._id }),
    BugReport.deleteMany({ projectId: project._id }),
  ]);

  res.status(200).json({ success: true, data: project });
}
