const express = require('express');
const router = express.Router();
const { initFirebase } = require('../services/firestore');
const db = initFirebase();

router.post('/mercadopago', async (req, res) => {
  const secret = req.headers['x-backend-secret'] || req.query.secret;
  if (!secret || secret !== process.env.BACKEND_WEBHOOK_SECRET) return res.status(401).send('unauthorized');

  const { bookingId, raw } = req.body;
  if (!bookingId) return res.status(400).send('missing bookingId');

  const ref = db.collection('appointments').doc(bookingId);
  const snap = await ref.get();
  if (!snap.exists) return res.status(404).send('not_found');

  await ref.update({ status: 'paid', paidAt: Date.now(), paymentRaw: raw || null });

  return res.json({ ok: true });
});

module.exports = router;