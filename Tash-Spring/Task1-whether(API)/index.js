const API_KEY = window.WEATHER_API_KEY;

const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');

async function getWeatherData(city) {
    if (!API_KEY) {
        console.error('Set window.WEATHER_API_KEY before using the weather dashboard.');
        return;
    }

    try {
        // 1. Fetch Current Weather to get data and coordinates
        const weatherRes = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`);
        const weatherData = await weatherRes.json();

        if (weatherData.cod !== 200) {
            alert("City not found! Please try again.");
            return;
        }

        const { lat, lon } = weatherData.coord;

        // 2. Fetch 5 Day / 3 Hour Forecast
        const forecastRes = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`);
        const forecastData = await forecastRes.json();

        // 3. Fetch Air Quality Index
        const aqiRes = await fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`);
        const aqiData = await aqiRes.json();

        updateUI(weatherData, forecastData, aqiData);
    } catch (error) {
        console.error("Error connecting to Weather API:", error);
    }
}

function updateUI(current, forecast, aqi) {
    // Update Main Weather Card
    document.getElementById('city-name').innerText = current.name;
    document.getElementById('temp').innerText = `${Math.round(current.main.temp)}°C`;
    document.getElementById('sky-desc').innerText = current.weather[0].description;
    document.getElementById('current-date').innerText = new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short' });

    // Update Side Metrics
    document.getElementById('humidity').innerText = `${current.main.humidity}%`;
    document.getElementById('wind').innerText = `${current.wind.speed} km/h`;
    document.getElementById('pressure').innerText = `${current.main.pressure} hPa`;
    document.getElementById('visibility').innerText = `${(current.visibility / 1000).toFixed(1)} km`;

    // Update Sunrise/Sunset
    const formatTime = (unix) => new Date(unix * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    document.getElementById('sunrise').innerText = formatTime(current.sys.sunrise);
    document.getElementById('sunset').innerText = formatTime(current.sys.sunset);

    // Update Air Quality
    const aqiLevels = ["Good", "Fair", "Moderate", "Poor", "Very Poor"];
    const aqiIndex = aqi.list[0].main.aqi;
    document.getElementById('aqi-val').innerText = aqiLevels[aqiIndex - 1];

    // Update 5-Day Forecast List
    const forecastList = document.getElementById('forecast-list');
    forecastList.innerHTML = '';
    // Filter for data at 12:00 PM each day to show a consistent daily forecast
    const dailyData = forecast.list.filter(f => f.dt_txt.includes("12:00:00"));

    dailyData.forEach(day => {
        const date = new Date(day.dt * 1000);
        forecastList.innerHTML += `
            <div class="forecast-item">
                <span>${getWeatherEmoji(day.weather[0].main)} ${Math.round(day.main.temp)}°C</span>
                <span>${date.toLocaleDateString('en-US', { weekday: 'long' })}</span>
                <span>${date.toLocaleDateString('en-GB')}</span>
            </div>
        `;
    });

    // Update Hourly Forecast Scroll
    const hourlyScroll = document.getElementById('hourly-scroll');
    hourlyScroll.innerHTML = '';
    // Show the next 8 intervals (24 hours)
    forecast.list.slice(0, 8).forEach(hour => {
        const time = new Date(hour.dt * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        hourlyScroll.innerHTML += `
            <div class="hour-pill">
                ${time} <br> ${getWeatherEmoji(hour.weather[0].main)} <br> ${Math.round(hour.main.temp)}°C
            </div>
        `;
    });
}

function getWeatherEmoji(mainCondition) {
    const mapping = {
        'Clear': '☀️',
        'Clouds': '☁️',
        'Rain': '🌧️',
        'Drizzle': '🌦️',
        'Thunderstorm': '⛈️',
        'Snow': '❄️',
        'Mist': '🌫️',
        'Haze': '🌫️',
        'Fog': '🌫️'
    };
    return mapping[mainCondition] || '☀️';
}

// Event Listeners for Search
searchBtn.addEventListener('click', () => {
    if (cityInput.value.trim()) getWeatherData(cityInput.value.trim());
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && cityInput.value.trim()) {
        getWeatherData(cityInput.value.trim());
    }
});

// Initial load with a default city
getWeatherData('London');