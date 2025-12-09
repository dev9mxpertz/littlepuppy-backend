const cron = require('node-cron');
const { initFirebase } = require('../services/firestore');
const db = initFirebase();

cron.schedule('*/15 * * * *', async () => {
  try {
    const now = new Date();

    const snap = await db.collection('appointments')
      .where('status', 'in', ['paid', 'partner_confirmed'])
      .get();

    snap.forEach(async doc => {
      const appt = doc.data();
      if (!appt.appointmentStart) return;
      const start = new Date(appt.appointmentStart);
      const diff = start - now;

      if (diff > (24*60*60*1000 - 15*60*1000) && diff < (24*60*60*1000 + 15*60*1000) && !appt.reminder24Sent) {
        await doc.ref.update({ reminder24Sent: true });
      }

      if (diff > (60*60*1000 - 15*60*1000) && diff < (60*60*1000 + 15*60*1000) && !appt.reminder1Sent) {
        await doc.ref.update({ reminder1Sent: true });
      }
    });
  } catch (err) {
    console.error('reminder worker error', err);
  }
});

module.exports = {};