import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import errorHandler from './middleware/errorHandler.js';
import bugRoutes from './routes/bugs.js';
import executionRoutes from './routes/executions.js';
import healthRoutes from './routes/health.js';
import projectRoutes from './routes/projects.js';
import testCaseRoutes from './routes/testCases.js';
import AppError from './utils/AppError.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.use(express.json());

app.use('/api/health', healthRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/test-cases', testCaseRoutes);
app.use('/api/bugs', bugRoutes);
app.use('/api/executions', executionRoutes);

app.use((req, _res, next) => {
  next(new AppError(`Not found: ${req.method} ${req.originalUrl}`, 404));
});

app.use(errorHandler);

export default app;
