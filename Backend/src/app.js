const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const postRoutes = require('./routes/post.routes');
const notificationRoutes = require('./routes/notification.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/health',(req, res) => {
    res.status(200).json({ message: 'API is healthy' });
});
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api', postRoutes);
app.use('/api/notifications', notificationRoutes);

module.exports = app;
