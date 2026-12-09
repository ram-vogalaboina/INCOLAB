import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  ownerId: { type: String, required: true, unique: true, index: true },
  displayName: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  profilePhoto: { type: String, default: '', maxlength: 700000 },
  role: { type: String, default: 'Software developer', trim: true, maxlength: 80 },
  bio: { type: String, default: '', trim: true, maxlength: 500 },
  skills: { type: [String], default: [] },
  availability: { type: String, enum: ['available', 'limited', 'unavailable'], default: 'available' },
  githubUrl: { type: String, default: '', maxlength: 300 },
  portfolioUrl: { type: String, default: '', maxlength: 300 },
  passwordHash: { type: String, required: true },
  passwordSalt: { type: String, required: true }
}, { timestamps: true });

export default mongoose.models.User || mongoose.model('User', userSchema);
