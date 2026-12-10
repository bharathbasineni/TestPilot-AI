import mongoose from 'mongoose';

const testExecutionSchema = new mongoose.Schema(
  {
    testCaseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TestCase',
      required: [true, 'Test case ID is required'],
      index: true,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project ID is required'],
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: ['Passed', 'Failed', 'Blocked'],
        message: 'Execution status must be Passed, Failed, or Blocked',
      },
      required: [true, 'Execution status is required'],
    },
    environment: {
      type: String,
      trim: true,
      default: 'Staging',
      maxlength: [60, 'Environment cannot exceed 60 characters'],
    },
    executedBy: {
      type: String,
      trim: true,
      default: 'QA Engineer',
      maxlength: [80, 'Executed by cannot exceed 80 characters'],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    },
    executedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        if (ret.testCaseId) {
          ret.testCaseId = ret.testCaseId.toString();
        }
        if (ret.projectId) {
          ret.projectId = ret.projectId.toString();
        }
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const TestExecution = mongoose.model('TestExecution', testExecutionSchema);

export default TestExecution;
