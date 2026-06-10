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
    //server ko update rakhne ke liye har 5 min m ek request bhejenge, toh server ko pata chalega ki koi request aa rahi hai aur wo sleep mode me nhi jayega, aur uptime robot ko bhi pata chalega ki server chal raha hai, toh wo bhi usko monitor karte rahega.
});
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api', postRoutes);
app.use('/api/notifications', notificationRoutes);

module.exports = app;

/* ha toh jab humare srever jo deploy kiya h uspe koi bhi request nhi ati 15-20 min ke baad toh wo server sleep mode me chala jata h aur jab bhi koi request aati h toh usko wapas se start karna padta h , aur start karne m 50 seconds se 1 min lag sakta h , toh iska kya solution h ?
har 5min m server pe ek request bhejo, toh hum toh nhin kar sakte toh ek bot h , Uptime robot , usko hum bolenge ki har 5 min server ek ek endpoint ko call kar , toh woh konse endpoint ko call karega? , woh login toh nhi kar sakta ana , na usko posts dekhne h , toh hum apne serevr me ek endpoint banate h , /api/health ,jo bas ok return karta h , toh serever aise chalu rehta h ,ok.
*/