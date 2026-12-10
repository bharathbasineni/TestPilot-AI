import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: [true, 'Project key is required'],
      trim: true,
      uppercase: true,
      unique: true,
      match: [/^[A-Za-z0-9-]{2,12}$/, 'Project key must be 2-12 letters, numbers, or hyphens'],
    },
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: [120, 'Project name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    owner: {
      type: String,
      trim: true,
      default: 'QA Team',
      maxlength: [80, 'Owner cannot exceed 80 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['Active', 'On Hold', 'Completed'],
        message: 'Status must be Active, On Hold, or Completed',
      },
      default: 'Active',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const Project = mongoose.model('Project', projectSchema);

export default Project;
