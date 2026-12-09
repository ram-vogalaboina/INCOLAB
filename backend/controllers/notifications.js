import mongoose from 'mongoose';
import Notification from '../models/Notification.js';
import { ownerId } from '../middleware/workspace.js';

export const notifications = {
  list: async (req, res) => {
    const recipientId = ownerId(req);
    const [items, unread] = await Promise.all([
      Notification.find({ recipientId }).sort({ createdAt: -1 }).limit(50),
      Notification.countDocuments({ recipientId, readAt: null })
    ]);
    res.json({
      unread,
      notifications: items.map(item => ({
        id: String(item._id),
        type: item.type,
        title: item.title,
        body: item.body,
        actorName: item.actorName,
        tab: item.tab,
        read: Boolean(item.readAt),
        createdAt: item.createdAt
      }))
    });
  },
  markRead: async (req, res) => {
    const recipientId = ownerId(req);
    if (req.params.id === 'read-all') {
      await Notification.updateMany({ recipientId, readAt: null }, { $set: { readAt: new Date() } });
      return res.json({ updated: true });
    }
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Notification not found.' });
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipientId },
      { $set: { readAt: new Date() } },
      { new: true }
    );
    if (!notification) return res.status(404).json({ error: 'Notification not found.' });
    res.json({ updated: true });
  }
};
