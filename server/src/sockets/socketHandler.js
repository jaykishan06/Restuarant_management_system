const setupSocketIO = (io) => {
  io.on('connection', (socket) => {
    console.log(`[Socket.io] Client connected: ${socket.id}`);

    // Join role-based or module-based room
    socket.on('join_room', (room) => {
      socket.join(room);
      console.log(`[Socket.io] Socket ${socket.id} joined room: ${room}`);
      socket.emit('joined_room', { room, success: true });
    });

    // Leave room
    socket.on('leave_room', (room) => {
      socket.leave(room);
      console.log(`[Socket.io] Socket ${socket.id} left room: ${room}`);
    });

    // Kitchen or Waiter status bump
    socket.on('kds:bump_status', (data) => {
      // Broadcast to KDS and POS
      io.emit('order_status_updated', data);
    });

    // Floor plan table status update
    socket.on('floor:update_table', (data) => {
      io.emit('table_status_updated', data);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.io] Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

module.exports = setupSocketIO;
