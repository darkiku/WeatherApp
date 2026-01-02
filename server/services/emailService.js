const nodemailer = require('nodemailer');
const cron = require('node-cron');
const fs = require('fs');
const path = require('path');
const { getWeatherByCity } = require('./weatherService');
require('dotenv').config();

const SUBSCRIBERS_FILE = path.join(__dirname, '../subscribers.json');

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

let subscribers = [];

const loadSubscribers = () => {
    try {
        if (fs.existsSync(SUBSCRIBERS_FILE)) {
            const data = fs.readFileSync(SUBSCRIBERS_FILE, 'utf8');
            subscribers = JSON.parse(data);
            console.log(`Loaded ${subscribers.length} subscribers`);
        }
    } catch (error) {
        console.error('Error loading subscribers:', error);
        subscribers = [];
    }
};

const saveSubscribers = () => {
    try {
        fs.writeFileSync(SUBSCRIBERS_FILE, JSON.stringify(subscribers, null, 2));
    } catch (error) {
        console.error('Error saving subscribers:', error);
    }
};

loadSubscribers();

const addSubscriber = async (email, city) => {
    const existing = subscribers.find(sub => sub.email === email && sub.city === city);
    if (existing) {
        return { success: false, error: 'Already subscribed to this city' };
    }

    subscribers.push({ email, city });
    saveSubscribers();

    try {
        await sendWeatherEmail(email, city, 'Welcome! Your Weather Subscription is Active');
        return { success: true };
    } catch (error) {
        console.error('Error sending welcome email:', error);
        return { success: false, error: error.message };
    }
};

const getRecommendations = (temp, description) => {
    let recommendations = [];

    if (temp < 10) {
        recommendations.push('Dress warmly today');
    } else if (temp > 25) {
        recommendations.push('Wear light clothing');
    }

    if (description.includes('rain')) {
        recommendations.push('Don\'t forget your umbrella');
    }

    return recommendations.length > 0 ? recommendations.join('. ') : 'Have a great day!';
};

const sendWeatherEmail = async (email, city, subject, isForecast = false) => {
    try {
        const weather = await getWeatherByCity(city);
        let htmlContent = `
            <h2>${subject}</h2>
            <p><strong>City:</strong> ${weather.city}, ${weather.country}</p>
            <p><strong>Temperature:</strong> ${weather.temperature}°C</p>
            <p><strong>Feels like:</strong> ${weather.feelsLike}°C</p>
            <p><strong>Description:</strong> ${weather.description}</p>
            <p><strong>Humidity:</strong> ${weather.humidity}%</p>
            <p><strong>Wind Speed:</strong> ${weather.windSpeed} m/s</p>
        `;

        if (isForecast) {
            const recommendations = getRecommendations(weather.temperature, weather.description);
            htmlContent += `<h3>Recommendations:</h3><p>${recommendations}</p>`;
        }

        await transporter.sendMail({
            from: process.env.SMTP_USER,
            to: email,
            subject: subject,
            html: htmlContent
        });

        console.log(`Email sent to ${email} for ${city}`);
    } catch (error) {
        console.error(`Error sending email to ${email}:`, error);
        throw error;
    }
};

const scheduleEmails = () => {
    cron.schedule('0 9 * * *', () => {
        console.log('Sending morning updates...');
        subscribers.forEach(sub => {
            sendWeatherEmail(sub.email, sub.city, 'Morning Weather Update');
        });
    });

    cron.schedule('0 13 * * *', () => {
        console.log('Sending afternoon updates...');
        subscribers.forEach(sub => {
            sendWeatherEmail(sub.email, sub.city, 'Afternoon Weather Update');
        });
    });

    cron.schedule('0 20 * * *', () => {
        console.log('Sending evening updates...');
        subscribers.forEach(sub => {
            sendWeatherEmail(sub.email, sub.city, 'Evening Weather Update');
        });
    });

    cron.schedule('0 22 * * *', () => {
        console.log('Sending tomorrow forecast...');
        subscribers.forEach(sub => {
            sendWeatherEmail(sub.email, sub.city, 'Tomorrow Weather Forecast', true);
        });
    });

    console.log('Email scheduler started');
};

module.exports = {
    addSubscriber,
    scheduleEmails
};