let io;

function initSocket(server, clientUrl) {
  const { Server } = require('socket.io');

  io = new Server(server, {
    cors: {
      origin: clientUrl,
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    socket.on('execution:subscribe', (executionId) => {
      socket.join(`execution:${executionId}`);
    });

    socket.on('execution:unsubscribe', (executionId) => {
      socket.leave(`execution:${executionId}`);
    });
  });

  return io;
}

function getIo() {
  return io;
}

module.exports = { initSocket, getIo };
