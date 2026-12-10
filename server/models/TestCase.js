import mongoose from 'mongoose';

const testCaseSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project ID is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Test case title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Test case description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    priority: {
      type: String,
      enum: {
        values: ['Critical', 'High', 'Medium', 'Low'],
        message: 'Priority must be Critical, High, Medium, or Low',
      },
      default: 'High',
    },
    expectedResult: {
      type: String,
      required: [true, 'Expected result is required'],
      trim: true,
      maxlength: [1000, 'Expected result cannot exceed 1000 characters'],
    },
    lastStatus: {
      type: String,
      enum: {
        values: ['Passed', 'Failed', 'Blocked', 'Not Run'],
        message: 'lastStatus must be Passed, Failed, Blocked, or Not Run',
      },
      default: 'Not Run',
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
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const TestCase = mongoose.model('TestCase', testCaseSchema);

export default TestCase;
