const Notification = require('../models/Notification');
const { isMemoryMode } = require('../config/db');
const { notifications } = require('./memoryStore');

function shapeNotification(notification) {
  return {
    id: notification.id || notification._id?.toString(),
    owner: notification.owner?.toString?.() || notification.owner,
    workflow: notification.workflow?.toString?.() || notification.workflow || null,
    execution: notification.execution?.toString?.() || notification.execution || null,
    type: notification.type,
    title: notification.title,
    message: notification.message,
    read: Boolean(notification.read),
    createdAt: notification.createdAt,
    updatedAt: notification.updatedAt
  };
}

async function listNotifications(ownerId) {
  if (isMemoryMode()) {
    return [...notifications.values()]
      .filter((notification) => notification.owner === ownerId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(shapeNotification);
  }

  const rows = await Notification.find({ owner: ownerId }).sort({ createdAt: -1 }).limit(50);
  return rows.map(shapeNotification);
}

module.exports = { listNotifications, shapeNotification };
