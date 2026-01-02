const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { getWeatherByCity } = require('../services/weatherService');
const { addSubscriber } = require('../services/emailService');

const favoritesPath = path.join(__dirname, '../data/favorites.json');

const readFavorites = () => {
    const data = fs.readFileSync(favoritesPath, 'utf8');
    return JSON.parse(data);
};

const writeFavorites = (favorites) => {
    fs.writeFileSync(favoritesPath, JSON.stringify(favorites, null, 2));
};

router.get('/weather', async (req, res) => {
    try {
        const favorites = readFavorites();
        const weatherData = [];

        for (const city of favorites) {
            const weather = await getWeatherByCity(city);
            weatherData.push(weather);
        }

        res.json(weatherData);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/weather/:city', async (req, res) => {
    try {
        const city = req.params.city;
        const favorites = readFavorites();

        if (!favorites.includes(city)) {
            return res.status(404).json({ error: 'City not in favorites' });
        }

        const weather = await getWeatherByCity(city);
        res.json(weather);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/weather', async (req, res) => {
    try {
        const { city } = req.body;
        const favorites = readFavorites();

        if (favorites.includes(city)) {
            return res.status(400).json({ error: 'City already in favorites' });
        }

        const weather = await getWeatherByCity(city);
        favorites.push(city);
        writeFavorites(favorites);

        res.status(201).json(weather);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/weather/:city', (req, res) => {
    try {
        const city = req.params.city;
        const { newPosition } = req.body;
        const favorites = readFavorites();

        const currentIndex = favorites.indexOf(city);
        if (currentIndex === -1) {
            return res.status(404).json({ error: 'City not in favorites' });
        }

        favorites.splice(currentIndex, 1);
        favorites.splice(newPosition, 0, city);
        writeFavorites(favorites);

        res.json({ message: 'Position updated', favorites });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/weather/:city', (req, res) => {
    try {
        const city = req.params.city;
        const favorites = readFavorites();

        const index = favorites.indexOf(city);
        if (index === -1) {
            return res.status(404).json({ error: 'City not in favorites' });
        }

        favorites.splice(index, 1);
        writeFavorites(favorites);

        res.json({ message: 'City removed', favorites });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/subscribe', async (req, res) => {
    try {
        const { email, city } = req.body;
        
        if (!email || !city) {
            return res.status(400).json({ error: 'Email and city are required' });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }

        const result = await addSubscriber(email, city);
        
        if (result.success) {
            res.json({ message: 'Subscribed successfully! Check your email.' });
        } else {
            res.status(400).json({ error: result.error });
        }
    } catch (error) {
        console.error('Subscribe error:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;