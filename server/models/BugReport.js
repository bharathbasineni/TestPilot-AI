import mongoose from 'mongoose';

const bugReportSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project ID is required'],
      index: true,
    },
    testCaseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TestCase',
      default: null,
    },
    title: {
      type: String,
      required: [true, 'Bug title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    severity: {
      type: String,
      enum: {
        values: ['Critical', 'High', 'Medium', 'Low'],
        message: 'Severity must be Critical, High, Medium, or Low',
      },
      default: 'High',
    },
    status: {
      type: String,
      enum: {
        values: ['Open', 'In Progress', 'Resolved', 'Closed'],
        message: 'Status must be Open, In Progress, Resolved, or Closed',
      },
      default: 'Open',
    },
    reproductionSteps: {
      type: String,
      required: [true, 'Reproduction steps are required'],
      trim: true,
      maxlength: [3000, 'Reproduction steps cannot exceed 3000 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        if (ret.projectId) {
          ret.projectId = ret.projectId.toString();
        }
        ret.testCaseId = ret.testCaseId ? ret.testCaseId.toString() : '';
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const BugReport = mongoose.model('BugReport', bugReportSchema);

export default BugReport;
