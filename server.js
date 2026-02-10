// server.js
require('dotenv').config();

const app = require('./app'); // Import the configured app from app.js

const PORT = process.env.PORT || 5001;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});