import mongoose from 'mongoose';
import AppError from './AppError.js';

export function assertValidObjectId(id, label = 'ID') {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(`Invalid ${label} format`, 400);
  }
}

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
