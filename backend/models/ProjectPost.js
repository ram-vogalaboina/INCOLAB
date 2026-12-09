import mongoose from 'mongoose';

const projectPostSchema = new mongoose.Schema({
  authorId: { type: String, required: true, index: true },
  authorName: { type: String, required: true },
  projectId: { type: String, required: true, index: true },
  achievement: { type: String, required: true, maxlength: 140 },
  content: { type: String, required: true, maxlength: 2000 },
  rolesNeeded: { type: [String], default: [] },
  requiredSkills: { type: [String], required: true }
}, { timestamps: true });

projectPostSchema.index({ createdAt: -1 });

const projectPostInterestSchema = new mongoose.Schema({
  postId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProjectPost', required: true },
  projectId: { type: String, required: true },
  authorId: { type: String, required: true, index: true },
  developerId: { type: String, required: true, index: true },
  developerName: { type: String, required: true },
  role: { type: String, required: true, maxlength: 80 },
  note: { type: String, default: '', maxlength: 500 },
  status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending', index: true },
  respondedAt: { type: Date, default: null }
}, { timestamps: true });

projectPostInterestSchema.index({ postId: 1, developerId: 1 }, { unique: true });

export const ProjectPost = mongoose.models.ProjectPost || mongoose.model('ProjectPost', projectPostSchema);
export const ProjectPostInterest = mongoose.models.ProjectPostInterest || mongoose.model('ProjectPostInterest', projectPostInterestSchema);
