import Notification from '../models/Notification.js';

export async function createNotification({
  recipientId,
  actorId = '',
  actorName = 'Incolab',
  type,
  title,
  body,
  tab
}) {
  if (!recipientId || recipientId === actorId) return null;
  return Notification.create({ recipientId, actorId, actorName, type, title, body, tab });
}
