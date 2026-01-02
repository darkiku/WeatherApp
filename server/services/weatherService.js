const axios = require('axios');
require('dotenv').config();

const API_KEY = process.env.OPENWEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

const getWeatherByCity = async (city) => {
    try {
        const response = await axios.get(`${BASE_URL}/weather`, {
            params: {
                q: city,
                appid: API_KEY,
                units: 'metric'
            }
        });

        const data = response.data;

        return {
            city: data.name,
            country: data.sys.country,
            temperature: data.main.temp,
            feelsLike: data.main.feels_like,
            description: data.weather[0].description,
            icon: data.weather[0].icon,
            humidity: data.main.humidity,
            pressure: data.main.pressure,
            windSpeed: data.wind.speed,
            rain: data.rain ? data.rain['3h'] : 0,
            coordinates: {
                lat: data.coord.lat,
                lon: data.coord.lon
            }
        };
    } catch (error) {
        throw new Error('City not found');
    }
};

const getForecast = async (city) => {
    try {
        const response = await axios.get(`${BASE_URL}/forecast`, {
            params: {
                q: city,
                appid: API_KEY,
                units: 'metric',
                cnt: 8
            }
        });

        return response.data.list[0];
    } catch (error) {
        throw new Error('Forecast not available');
    }
};

module.exports = {
    getWeatherByCity,
    getForecast
};