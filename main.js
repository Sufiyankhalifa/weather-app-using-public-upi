
const searchBtn = document.getElementById('search-btn');
const cityInput = document.getElementById('city-input');
const temperature = document.getElementById('temperature');
const cityName = document.getElementById('city-name');
const condition = document.getElementById('condition');
const windSpeed = document.getElementById('wind-speed');
const humidity = document.getElementById('humidity'); // Open-Meteo simple current_weather doesn't give humidity, need 'current=temperature_2m,relative_humidity_2m...'
const visibility = document.getElementById('visibility'); // Same for visibility
const weatherIcon = document.getElementById('weather-icon');
const body = document.body;

// Open-Meteo Base URLs
const GEO_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';

// Mapping WMO codes to weather conditions and icons/bg
function getWeatherType(code) {
    // 0: Clear sky
    if (code === 0) return { type: 'clear', icon: '01d', label: 'Clear Sky' };
    // 1, 2, 3: Mainly clear, partly cloudy, overcast
    if ([1, 2, 3].includes(code)) return { type: 'clouds', icon: '03d', label: 'Cloudy' };
    // 45, 48: Fog
    if ([45, 48].includes(code)) return { type: 'clouds', icon: '50d', label: 'Foggy' };
    // 51-67: Drizzle / Rain
    if (code >= 51 && code <= 67) return { type: 'rain', icon: '09d', label: 'Rainy' };
    // 71-77: Snow
    if (code >= 71 && code <= 77) return { type: 'snow', icon: '13d', label: 'Snowy' };
    // 80-82: Rain showers
    if (code >= 80 && code <= 82) return { type: 'rain', icon: '10d', label: 'Rain Showers' };
    // 85-86: Snow showers
    if (code >= 85 && code <= 86) return { type: 'snow', icon: '13d', label: 'Snow Showers' };
    // 95-99: Thunderstorm
    if (code >= 95 && code <= 99) return { type: 'thunder', icon: '11d', label: 'Thunderstorm' };

    return { type: 'clear', icon: '01d', label: 'Clear' };
}

async function fetchWeather(city) {
    try {
        // 1. Geocoding
        const geoRes = await fetch(`${GEO_API_URL}?name=${city}&count=1&language=en&format=json`);
        const geoData = await geoRes.json();

        if (!geoData.results) {
            alert('City not found!');
            return;
        }

        const { latitude, longitude, name, country } = geoData.results[0];

        // 2. Weather Data
        // Requesting current variables
        const weatherRes = await fetch(
            `${WEATHER_API_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,visibility&wind_speed_unit=kmh`
        );
        const weatherData = await weatherRes.json();

        updateUI(weatherData.current, name, country);

    } catch (error) {
        console.error('Error fetching data:', error);
        alert('Something went wrong. Please try again.');
    }
}

function updateUI(data, city, country) {
    const { temperature_2m, relative_humidity_2m, weather_code, wind_speed_10m, visibility: vis } = data;

    // Update Text
    temperature.innerText = `${Math.round(temperature_2m)}°`;
    cityName.innerText = `${city}`;
    windSpeed.innerText = `${wind_speed_10m} km/h`;
    humidity.innerText = `${relative_humidity_2m}%`;

    // Visibility is in meters, convert to km
    const visKm = (vis / 1000).toFixed(1);
    visibility.innerText = `${visKm} km`;

    // Visuals
    const weatherInfo = getWeatherType(weather_code);
    condition.innerText = weatherInfo.label;

    // Icon (using OpenWeatherMap icons for now as they are reliable)
    weatherIcon.src = `https://openweathermap.org/img/wn/${weatherInfo.icon}@4x.png`;
    weatherIcon.classList.remove('hidden');

    // Background
    body.className = ''; // remove all previous classes
    body.classList.add(weatherInfo.type); // add new class e.g. 'rain'

    // Trigger animations
    document.querySelector('.weather-main').classList.remove('fade-in');
    void document.querySelector('.weather-main').offsetWidth; // trigger reflow
    document.querySelector('.weather-main').classList.add('fade-in');
}

// Event Listeners
searchBtn.addEventListener('click', () => {
    const city = cityInput.value;
    if (city) fetchWeather(city);
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value;
        if (city) fetchWeather(city);
    }
});

// Initial Load
fetchWeather('London');
