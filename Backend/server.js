require('dotenv').config();

const http = require('http');
const app = require('./src/app');
const connectDB = require('./src/db/db');
const setupSocket = require('./src/socket');

const PORT = process.env.PORT || 3000;

connectDB();

const server = http.createServer(app);
setupSocket(server);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
