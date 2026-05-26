function retryBackoff(attemptsMade) {
  return Math.min(30000, 1000 * 2 ** attemptsMade);
}

module.exports = { retryBackoff };
