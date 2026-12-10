import { isDbConnected } from '../config/db.js';
import AppError from '../utils/AppError.js';

export default function requireDb(req, res, next) {
  if (!isDbConnected()) {
    return next(
      new AppError(
        'Database unavailable. Verify MONGODB_URI and MongoDB Atlas connectivity.',
        503
      )
    );
  }
  return next();
}
