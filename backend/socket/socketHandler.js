/**
 * Socket.io event handler
 *
 * Rooms strategy:
 *  - user_<id>  → personal room for each user (for targeted notifications)
 *  - ngo_room   → all NGOs join this room to receive new donation broadcasts
 */
const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // User joins their personal room after login
    socket.on('join', (userId) => {
      if (userId) {
        socket.join(`user_${userId}`);
        console.log(`👤 User ${userId} joined room: user_${userId}`);
      }
    });

    // NGO users join the shared NGO room to receive new donation events
    socket.on('join_ngo_room', () => {
      socket.join('ngo_room');
      console.log(`🏢 Socket ${socket.id} joined ngo_room`);
    });

    // Leave rooms on disconnect
    socket.on('disconnect', () => {
      console.log(`❌ Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = socketHandler;
