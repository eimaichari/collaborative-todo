const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());

// HTTP server
app.get('/status', (req, res) => {
  res.send('I am live');
});

const PORT = 4000;
console.log('Starting server...');
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
