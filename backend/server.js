require('dotenv').config();
const connectDB = require('./config/db');
const app = require('./app');
require('./listeners/reminderListener'); // register the event listener once at start-up

const PORT = process.env.PORT || 5000;

async function start() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing in .env');
  await connectDB();
  app.listen(PORT, () => console.log(`MediSlot API running on http://localhost:${PORT}`));
}

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
