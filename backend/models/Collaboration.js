import mongoose from 'mongoose';

const invitationSchema = new mongoose.Schema({
  fromId: { type: String, required: true, index: true },
  fromName: { type: String, required: true },
  toId: { type: String, required: true, index: true },
  toName: { type: String, required: true },
  projectId: { type: String, required: true, index: true },
  projectName: { type: String, required: true },
  role: { type: String, default: 'Collaborator', maxlength: 80 },
  note: { type: String, default: '', maxlength: 500 },
  status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending', index: true },
  respondedAt: { type: Date, default: null }
}, { timestamps: true });

invitationSchema.index(
  { fromId: 1, toId: 1, projectId: 1 },
  { unique: true, partialFilterExpression: { status: 'pending' } }
);

const participantSchema = new mongoose.Schema({
  ownerId: { type: String, required: true },
  displayName: { type: String, required: true }
}, { _id: false });

const conversationSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  type: { type: String, enum: ['direct', 'project'], required: true },
  projectId: { type: String, default: '', index: true },
  projectName: { type: String, default: '' },
  participantIds: { type: [String], required: true, index: true },
  participants: { type: [participantSchema], required: true },
  lastMessageText: { type: String, default: '' },
  lastMessageSenderId: { type: String, default: '' },
  lastMessageAt: { type: Date, default: null }
}, { timestamps: true });

const messageSchema = new mongoose.Schema({
  conversationId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  senderId: { type: String, required: true },
  senderName: { type: String, required: true },
  text: { type: String, required: true, maxlength: 2000 },
  readBy: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now }
}, { versionKey: false });

messageSchema.index({ conversationId: 1, createdAt: -1 });

export const Invitation = mongoose.models.Invitation || mongoose.model('Invitation', invitationSchema);
export const Conversation = mongoose.models.Conversation || mongoose.model('Conversation', conversationSchema);
export const Message = mongoose.models.Message || mongoose.model('Message', messageSchema);
