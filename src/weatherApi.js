const CURRENT_WEATHER_URL = 'https://api.openweathermap.org/data/2.5/weather';

export async function getWeatherInfo(location, apiKey, signal) {
  if (!apiKey) {
    throw new Error('Add your OpenWeatherMap API key to .env.local to load live weather.');
  }

  const params = new URLSearchParams({ appid: apiKey, units: 'metric' });
  if (typeof location === 'string') {
    params.set('q', location);
  } else {
    params.set('lat', String(location.lat));
    params.set('lon', String(location.lon));
  }

  const response = await fetch(`${CURRENT_WEATHER_URL}?${params}`, { signal });
  if (!response.ok) {
    if (response.status === 404) throw new Error(`We couldn't find “${location}”. Check the spelling and try again.`);
    if (response.status === 401) throw new Error('The OpenWeatherMap API key is invalid or not active yet.');
    if (response.status === 429) throw new Error('The weather service is busy. Please wait a moment and try again.');
    throw new Error(`Weather service returned an error (${response.status}). Please try again.`);
  }

  const data = await response.json();
  const condition = data.weather?.[0];
  if (!condition || !Number.isFinite(data.main?.temp)) {
    throw new Error('The weather service returned incomplete data. Please try another city.');
  }

  return {
    city: data.name,
    country: data.sys?.country ?? '',
    temperature: data.main.temp,
    feelsLike: data.main.feels_like,
    minTemperature: data.main.temp_min,
    maxTemperature: data.main.temp_max,
    humidity: data.main.humidity,
    pressure: data.main.pressure,
    windSpeed: data.wind?.speed ?? 0,
    windDirection: data.wind?.deg ?? null,
    visibility: data.visibility ?? null,
    description: condition.description,
    condition: condition.main,
    iconCode: condition.icon,
    sunrise: data.sys?.sunrise ?? null,
    sunset: data.sys?.sunset ?? null,
    receivedAt: Date.now()
  };
}

export function getWindDirection(degrees) {
  if (degrees === null || degrees === undefined) return '—';
  return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(degrees / 45) % 8];
}

export function formatIndianTime(timestamp, options = {}) {
  if (!timestamp) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    ...options
  }).format(new Date(timestamp * 1000));
}
