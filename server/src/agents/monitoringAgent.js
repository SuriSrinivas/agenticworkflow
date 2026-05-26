function monitoringEvent(message, metadata = {}) {
  return {
    agent: 'monitoring',
    level: 'info',
    eventType: 'monitoring.event',
    message,
    metadata
  };
}

module.exports = { monitoringEvent };
