const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('./models/user.model');
const Message = require('./models/message.model');
const Conversation = require('./models/conversation.model');

function setupSocket(server) {
  const io = new Server(server, {
    cors: { origin: '*', methods: ['GET', 'POST'] }
  });

  const onlineUsers = new Map();

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('No token'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('username profilePic');
      if (!user) return next(new Error('User not found'));
      socket.user = user;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    onlineUsers.set(socket.user._id.toString(), socket.id);
    io.emit('online-users', Array.from(onlineUsers.keys()));

    socket.on('get-conversations', async () => {
      const conversations = await Conversation.find({
        members: socket.user._id
      }).populate('members', 'username profilePic').sort({ updatedAt: -1 });
      socket.emit('conversations', conversations);
    });

    socket.on('get-messages', async (conversationId) => {
      const messages = await Message.find({ conversationId }).populate('sender', 'username profilePic').sort({ createdAt: 1 });
      socket.emit('messages', messages);
    });

    socket.on('send-message', async ({ receiverId, text }) => {
      let conversation = await Conversation.findOne({
        members: { $all: [socket.user._id, receiverId] }
      });

      if (!conversation) {
        conversation = await Conversation.create({
          members: [socket.user._id, receiverId]
        });
      }

      conversation.updatedAt = new Date();
      await conversation.save();

      const message = await Message.create({
        conversationId: conversation._id,
        sender: socket.user._id,
        text
      });

      const populated = await Message.findById(message._id).populate('sender', 'username profilePic');

      const receiverSocket = onlineUsers.get(receiverId);
      if (receiverSocket) {
        io.to(receiverSocket).emit('new-message', populated);
      }
      socket.emit('new-message', populated);
    });

    socket.on('disconnect', () => {
      onlineUsers.delete(socket.user._id.toString());
      io.emit('online-users', Array.from(onlineUsers.keys()));
    });
  });

  return io;
}

module.exports = setupSocket;
