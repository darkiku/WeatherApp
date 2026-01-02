const express = require('express');
const cors = require('cors');
const path = require('path');
const logger = require('./middleware/logger');
const weatherRoutes = require('./routes/weather');
const { scheduleEmails } = require('./services/emailService');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(logger);

app.use(express.static(path.join(__dirname, '../public')));

app.use('/api', weatherRoutes);

scheduleEmails();

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});