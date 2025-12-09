const axios = require('axios');
const MP_ACCESS_TOKEN = process.env.MERCADOPAGO_ACCESS_TOKEN;

async function createPreference({ bookingId, title, unit_price, quantity = 1, collector_id, back_urls }) {
  const url = 'https://api.mercadopago.com/checkout/preferences';
  const items = [{
    id: bookingId,
    title,
    quantity,
    unit_price,
    seller_id: collector_id
  }];

  const payload = {
    items,
    external_reference: bookingId,
    back_urls: back_urls || {
      success: process.env.APP_SUCCESS_URL,
      failure: process.env.APP_FAILURE_URL,
      pending: process.env.APP_PENDING_URL
    },
    auto_return: 'approved',
    payment_methods: {
      excluded_payment_methods: [],
      excluded_payment_types: [],
      installments: 12
    }
  };

  const resp = await axios.post(url, payload, {
    headers: { Authorization: `Bearer ${MP_ACCESS_TOKEN}` }
  });
  return resp.data;
}

module.exports = { createPreference };