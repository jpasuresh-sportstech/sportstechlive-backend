require('dotenv').config();
const mongoose = require('mongoose');
const app      = require('./src/app');

const PORT     = process.env.PORT     || 3000;
const MONGO_URI = process.env.MONGO_URI;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅  MongoDB connected');
    app.listen(PORT, () => {
      console.log(`🚀  Sportstech Live API running on http://localhost:${PORT}`);
      console.log(`📋  Health: http://localhost:${PORT}/health`);
    });
  })
  .catch(err => {
    console.error('❌  MongoDB connection failed:', err.message);
    process.exit(1);
  });
