const notificationService = require('../services/notificationService');

async function list(req, res) {
  const notifications = await notificationService.listNotifications(req.user.id);
  res.json({ notifications });
}

module.exports = { list };
