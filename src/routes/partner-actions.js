const express = require('express');
const router = express.Router();
const { initFirebase } = require('../services/firestore');
const db = initFirebase();

router.post('/confirm', async (req, res) => {
  const { bookingId, partnerId } = req.body;
  if (!bookingId || !partnerId) return res.status(400).send('missing');

  const ref = db.collection('appointments').doc(bookingId);
  const snap = await ref.get();
  if (!snap.exists) return res.status(404).send('booking_not_found');
  const appt = snap.data();
  if (appt.partnerId !== partnerId) return res.status(403).send('forbidden');

  await ref.update({ status: 'partner_confirmed', confirmedAt: Date.now() });

  return res.json({ ok: true });
});

router.post('/suggest_time', async (req, res) => {
  const { bookingId, partnerId, suggestedDate, suggestedTimeSlot } = req.body;
  if (!bookingId || !partnerId || !suggestedDate || !suggestedTimeSlot) return res.status(400).send('missing');
  const ref = db.collection('appointments').doc(bookingId);
  const snap = await ref.get();
  if (!snap.exists) return res.status(404).send('booking_not_found');
  const appt = snap.data();
  if (appt.partnerId !== partnerId) return res.status(403).send('forbidden');

  await ref.update({ status: 'partner_suggested_time', suggestedDate, suggestedTimeSlot });

  return res.json({ ok: true });
});

router.post('/complete', async (req, res) => {
  const { bookingId, partnerId } = req.body;
  if (!bookingId || !partnerId) return res.status(400).send('missing');
  const ref = db.collection('appointments').doc(bookingId);
  const snap = await ref.get();
  if (!snap.exists) return res.status(404).send('booking_not_found');
  const appt = snap.data();
  if (appt.partnerId !== partnerId) return res.status(403).send('forbidden');

  await ref.update({ status: 'completed', completedAt: Date.now() });
  return res.json({ ok: true });
});

module.exports = router;