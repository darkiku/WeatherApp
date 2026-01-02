let map;
let marker;

const searchBtn = document.getElementById('searchBtn');
const addFavoriteBtn = document.getElementById('addFavoriteBtn');
const cityInput = document.getElementById('cityInput');
const weatherDisplay = document.getElementById('weatherDisplay');
const favoritesList = document.getElementById('favoritesList');
const subscribeBtn = document.getElementById('subscribeBtn');
const emailInput = document.getElementById('emailInput');
const subCityInput = document.getElementById('subCityInput');
const mapElement = document.getElementById('map');

let currentCity = '';

const initMap = () => {
    map = L.map('map').setView([51.505, -0.09], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: 'OpenStreetMap'
    }).addTo(map);
};

const updateMap = (lat, lon, cityName) => {
    if (!map) {
        initMap();
    }
    
    mapElement.classList.add('active');
    
    map.setView([lat, lon], 13);
    
    if (marker) {
        map.removeLayer(marker);
    }
    
    marker = L.marker([lat, lon]).addTo(map)
        .bindPopup(cityName)
        .openPopup();
};

const displayWeather = (data) => {
    weatherDisplay.innerHTML = `
        <h2>${data.city}, ${data.country}</h2>
        <div class="weather-info">
            <div class="weather-item">
                <h3>Temperature</h3>
                <p>${data.temperature}°C</p>
            </div>
            <div class="weather-item">
                <h3>Feels Like</h3>
                <p>${data.feelsLike}°C</p>
            </div>
            <div class="weather-item">
                <h3>Description</h3>
                <p>${data.description}</p>
            </div>
            <div class="weather-item">
                <h3>Humidity</h3>
                <p>${data.humidity}%</p>
            </div>
            <div class="weather-item">
                <h3>Pressure</h3>
                <p>${data.pressure} hPa</p>
            </div>
            <div class="weather-item">
                <h3>Wind Speed</h3>
                <p>${data.windSpeed} m/s</p>
            </div>
            <div class="weather-item">
                <h3>Rain (3h)</h3>
                <p>${data.rain} mm</p>
            </div>
        </div>
    `;
    weatherDisplay.classList.add('active');
    
    updateMap(data.coordinates.lat, data.coordinates.lon, data.city);
};

const searchWeather = async () => {
    const city = cityInput.value.trim();
    if (!city) {
        alert('Please enter a city name');
        return;
    }
    
    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=b78628dae736083630856d8721ec67a9&units=metric`);
        const data = await response.json();
        
        if (response.ok) {
            currentCity = city;
            const weatherData = {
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
            displayWeather(weatherData);
        } else {
            alert('City not found');
        }
    } catch (error) {
        alert('Error fetching weather data');
    }
};

const addToFavorites = async () => {
    if (!currentCity) {
        alert('Please search for a city first');
        return;
    }
    
    try {
        const response = await fetch('/api/weather', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ city: currentCity })
        });
        
        if (response.ok) {
            alert('City added to favorites');
            loadFavorites();
        } else {
            const error = await response.json();
            alert(error.error);
        }
    } catch (error) {
        alert('Error adding to favorites');
    }
};

const loadFavorites = async () => {
    try {
        const response = await fetch('/api/weather');
        const data = await response.json();
        
        favoritesList.innerHTML = '';
        
        data.forEach((weather, index) => {
            const item = document.createElement('div');
            item.className = 'favorite-item';
            item.innerHTML = `
                <span>${weather.city} - ${weather.temperature}°C</span>
                <button onclick="removeFromFavorites('${weather.city}')">Remove</button>
            `;
            favoritesList.appendChild(item);
        });
    } catch (error) {
        console.error('Error loading favorites');
    }
};

const removeFromFavorites = async (city) => {
    try {
        const response = await fetch(`/api/weather/${city}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadFavorites();
        }
    } catch (error) {
        alert('Error removing from favorites');
    }
};

const subscribe = async () => {
    const email = emailInput.value.trim();
    const city = subCityInput.value.trim();
    
    if (!email || !city) {
        alert('Please enter both email and city');
        return;
    }
    
    try {
        const response = await fetch('/api/subscribe', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, city })
        });
        
        if (response.ok) {
            alert('Subscribed successfully');
            emailInput.value = '';
            subCityInput.value = '';
        }
    } catch (error) {
        alert('Error subscribing');
    }
};

searchBtn.addEventListener('click', searchWeather);
addFavoriteBtn.addEventListener('click', addToFavorites);
subscribeBtn.addEventListener('click', subscribe);

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchWeather();
    }
});

loadFavorites();