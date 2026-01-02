# Weather API Application

## Description
Weather application that shows real-time weather data, manages favorite cities, and sends email notifications.

## Setup Instructions

1. Install dependencies:
npm install

2. Create .env file with:
OPENWEATHER_API_KEY=your_key
PORT=3000
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

3. Create folders and files:
mkdir data logs
echo [] > data/favorites.json
echo [] > subscribers.json

4. Run server:
npm start

Server runs on http://localhost:3000

## API Endpoints

GET /api/weather - Get all favorite cities weather
GET /api/weather/:city - Get specific city weather
POST /api/weather - Add city to favorites (body: {"city": "London"})
PUT /api/weather/:city - Change city position (body: {"newPosition": 0})
DELETE /api/weather/:city - Remove city from favorites
POST /api/subscribe - Subscribe to emails (body: {"email": "test@mail.com", "city": "London"})

## Features

Weather Information:
- Shows temperature, feels like, description, humidity, pressure, wind speed, rain
- Map with city location using Leaflet
- All logic in JavaScript files

RESTful API:
- 5 endpoints for weather management
- Data stored in JSON files

Logging Middleware:
- Logs all requests with method, URL, timestamp, IP
- Saves to console and requests.log file

Email Notifications:
- Sends weather updates at 09:00, 13:00, 20:00
- Sends forecast with recommendations at 22:00
- Recommendations based on temperature and rain

## Project Structure

server/server.js - main server
server/routes/weather.js - API routes
server/services/weatherService.js - weather API calls
server/services/emailService.js - email and scheduling
server/middleware/logger.js - request logging
public/ - HTML, CSS, JavaScript frontend
data/favorites.json - favorite cities storage
subscribers.json - email subscribers

## Technologies

Node.js, Express, OpenWeatherMap API, Leaflet Maps, Nodemailer, node-cron

## Design Decisions

Used JSON files instead of database as required
Middleware logs requests before route handlers
Modular structure with separated services
Cron jobs for automated email scheduling
Error handling in all endpoints
