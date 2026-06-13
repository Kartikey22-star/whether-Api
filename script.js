const weatherForm = document.getElementById('weatherForm');
const cityInput = document.getElementById('cityInput');
const message = document.getElementById('message');
const weatherResult = document.getElementById('weatherResult');

const cityName = document.getElementById('cityName');
const temperature = document.getElementById('temperature');
const condition = document.getElementById('condition');
const humidity = document.getElementById('humidity');
const wind = document.getElementById('wind');
const maxTemp = document.getElementById('maxTemp');
const minTemp = document.getElementById('minTemp');

const weatherCodes = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Foggy',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  80: 'Rain showers',
  81: 'Moderate rain showers',
  82: 'Heavy rain showers',
  95: 'Thunderstorm'
};

weatherForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();

  if (!city) {
    showMessage('Please enter a city name.');
    return;
  }

  showMessage('Loading weather data...', false);
  weatherResult.classList.add('d-none');

  try {
    const location = await getLocation(city);
    const weather = await getWeather(location.latitude, location.longitude);
    displayWeather(location, weather);
    showMessage('', false);
  } catch (error) {
    showMessage(error.message);
  }
});

async function getLocation(city) {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const response = await fetch(geoUrl);
  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error('City not found. Please try another city.');
  }

  return data.results[0];
}

async function getWeather(latitude, longitude) {
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;
  const response = await fetch(weatherUrl);

  if (!response.ok) {
    throw new Error('Unable to fetch weather data.');
  }

  return await response.json();
}

function displayWeather(location, data) {
  cityName.textContent = `${location.name}, ${location.country}`;
  temperature.textContent = Math.round(data.current.temperature_2m);
  condition.textContent = weatherCodes[data.current.weather_code] || 'Weather data available';
  humidity.textContent = `${data.current.relative_humidity_2m}%`;
  wind.textContent = `${data.current.wind_speed_10m} km/h`;
  maxTemp.textContent = `${Math.round(data.daily.temperature_2m_max[0])}°C`;
  minTemp.textContent = `${Math.round(data.daily.temperature_2m_min[0])}°C`;

  weatherResult.classList.remove('d-none');
}

function showMessage(text, isError = true) {
  message.textContent = text;
  message.style.color = isError ? '#dc3545' : '#198754';
}
