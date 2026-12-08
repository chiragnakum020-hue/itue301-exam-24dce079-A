const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulates sending an SMS reminder (takes 2 seconds) without blocking the API response
appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} - ${appointmentNo} (${doctorName}, ${new Date(date).toISOString().slice(0, 10)} ${timeSlot})`);
    await delay(2000); // pretend to call an SMS gateway
    console.log(`[REMINDER] done ${new Date().toISOString()} - ${appointmentNo}`);
  } catch (err) {
    console.error('[REMINDER] failed:', err.message); // never crash the server
  }
});

// An 'error' event with no listener would throw and crash the process
appointmentEvents.on('error', (err) => console.error('[EVENTS] error:', err.message));
