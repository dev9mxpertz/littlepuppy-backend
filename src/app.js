require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const bookings = require('./routes/bookings');
const partnerActions = require('./routes/partner-actions');
const webhooks = require('./routes/webhooks');

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '1mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/', (req, res) => res.send('LittlePuppy Backend is running'));

app.use('/bookings', bookings);
app.use('/partner', partnerActions);
app.use('/webhooks', webhooks);

require('./workers/reminders');

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));