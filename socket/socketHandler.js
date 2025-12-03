const Message = require('../models/Message');

// Maps userId to socket.id
const userSocketMap = new Map();

function socketHandler(io) {

  io.on('connection', (socket) => {
    // 1. Check if user is authenticated from session
    if (!socket.request.user) {
      console.log('Socket connection denied: User not authenticated.');
      return socket.disconnect(true);
    }

    // 2. Get user info from the session
    const user = socket.request.user.toObject ? socket.request.user.toObject() : socket.request.user;
    const userId = user._id.toString();
    const displayName = user.name;
    const userAvatar = user.avatar;
    
    console.log(`User connected: ${displayName} (Socket: ${socket.id}, UserID: ${userId})`);
    
    // 3. Set user as online
    userSocketMap.set(userId, socket.id);
    socket.userId = userId;
    
    // 4. Tell *other* users this user is online
    socket.broadcast.emit('user-online', { userId });

    // 5. Tell *this* user who is already online
    const otherOnlineIds = Array.from(userSocketMap.keys()).filter(id => id !== userId);
    socket.emit('currently-online', otherOnlineIds);

    // --- Handle Simple Messages ---
    socket.on('sendMessage', async (msgData, ack) => {
      try {
        const { receiverId, msg } = msgData;

        // Save message to database
        const newMessage = new Message({
          sender: socket.userId,
          receiver: receiverId,
          msg: {
            type: msg.type,
            message: msg.message,
            display: msg.display
          }
        });
        await newMessage.save();

        // Populate sender info
        await newMessage.populate('sender', 'name avatar _id');

        // Find receiver's socket
        const receiverSocketId = userSocketMap.get(receiverId);
        
        if (receiverSocketId) {
          // Emit to receiver
          io.to(receiverSocketId).emit('newMessage', newMessage);
        }
        
        // Acknowledge back to sender
        ack({ ok: true, message: newMessage });

      } catch (err) {
        console.error('Error in sendMessage:', err);
        ack({ ok: false, error: 'Failed to send message' });
      }
    });

    // --- WebRTC Call Signaling ---
    
    // A user is starting a call
    socket.on('call-user', ({ to, offer }) => {
      const toSocketId = userSocketMap.get(to);
      
      if (toSocketId) {
        console.log(`Relaying 'call-made' from ${socket.userId} to ${to}`);
        // Use the user info we got from the session
        io.to(toSocketId).emit('call-made', {
          from: socket.userId,
          fromName: displayName, 
          fromAvatar: userAvatar,
          offer
        });
      }
    });

    // A user is answering a call
    socket.on('make-answer', ({ to, answer }) => {
      const toSocketId = userSocketMap.get(to);
      if (toSocketId) {
        console.log(`Relaying 'answer-made' from ${socket.userId} to ${to}`);
        io.to(toSocketId).emit('answer-made', {
          from: socket.userId,
          answer
        });
      }
    });

    // Relaying ICE candidates
    socket.on('ice-candidate', ({ to, candidate }) => {
   const toSocketId = userSocketMap.get(to);
      if (toSocketId) {
        io.to(toSocketId).emit('ice-candidate', {
          from: socket.userId,
          candidate
        });
      }
    });

    // A user hung up
    socket.on('call-ended', ({ to }) => {
      const toSocketId = userSocketMap.get(to);
      if (toSocketId) {
     console.log(`Relaying 'call-ended' from ${socket.userId} to ${to}`);
        io.to(toSocketId).emit('call-ended');
      }
    });
    
    // --- Handle Disconnect ---
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${displayName} (Socket: ${socket.id})`);
   if (socket.userId) {
        userSocketMap.delete(socket.userId);
        // Notify others this user is offline
        socket.broadcast.emit('user-offline', { userId: socket.userId });
      }
    });
  });
}

module.exports = socketHandler;