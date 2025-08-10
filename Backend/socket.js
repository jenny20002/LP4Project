let io;

export const init = (serverInstance) => {
  io = serverInstance;
  io.on('connection', (socket) => {
    console.log('🔌 Socket conectado:', socket.id);

    socket.on('join', (userId) => {
      socket.join(userId);
      console.log(`📥 Usuario con ID ${userId} se unió a la sala`);
    });

    socket.on('disconnect', () => {
      console.log('❌ Socket desconectado:', socket.id);
    });
  });
};

export const getIO = () => {
  if (!io) throw new Error('Socket no ha sido inicializado');
  return io;
};
