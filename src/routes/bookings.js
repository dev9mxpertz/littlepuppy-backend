const express = require('express');
const router = express.Router();
const { initFirebase } = require('../services/firestore');
const { haversineDistance } = require('../services/distance');
const axios = require('axios');

const db = initFirebase();

router.post('/create', async (req, res) => {
  try {
    const {
      userId, partnerId, petId, serviceType, date, timeSlot,
      pickupDeliveryOption, userAddress
    } = req.body;

    if (!userId || !partnerId || !serviceType || !date || !timeSlot) {
      return res.status(400).json({ error: 'missing required fields' });
    }

    const partnerSnap = await db.collection('partners').doc(partnerId).get();
    if (!partnerSnap.exists) return res.status(404).json({ error: 'partner_not_found' });
    const partner = partnerSnap.data();

    const userSnap = await db.collection('users').doc(userId).get();
    let user = userSnap.exists ? userSnap.data() : {};
    if (!user.latitude || !user.longitude) {
      if (!userAddress || !userAddress.latitude || !userAddress.longitude) {
        return res.status(400).json({ error: 'user_address_missing' });
      }
      user.latitude = userAddress.latitude;
      user.longitude = userAddress.longitude;
    }

    const distance_km = haversineDistance(
      Number(user.latitude), Number(user.longitude),
      Number(partner.latitude), Number(partner.longitude)
    );

    const allowed = distance_km <= (partner.service_radius_km || 0);
    const service_fee = partner.service_fee || 0;
    const totalValue = Number(service_fee);

    const appointment = {
      userId, partnerId, petId, serviceType, date, timeSlot, pickupDeliveryOption,
      service_fee, service_radius_km: partner.service_radius_km,
      distance_km,
      pickupTime: null, deliveryTime: null,
      totalValue,
      status: 'pending_partner_response',
      timestamp: Date.now()
    };

    const appointmentRef = await db.collection('appointments').add(appointment);
    const bookingId = appointmentRef.id;

    try {
      await axios.post(process.env.N8N_WEBHOOK_URL, {
        bookingId,
        partnerId,
        partnerName: partner.name,
        partnerPhone: partner.phone || null,
        service: serviceType,
        time: `${date} ${timeSlot}`,
        deepLink: `${process.env.DEEP_LINK_BASE}?bookingId=${bookingId}`
      }, { timeout: 5000 });
    } catch (err) {
      console.error('n8n webhook error', err?.message || err);
    }

    return res.json({ bookingId, distance_km, pickup_delivery_allowed: allowed, appointment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal_error', details: err.message });
  }
});

module.exports = router;