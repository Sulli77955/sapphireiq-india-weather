const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

const WEATHER_CODES = new Map([
  [0, ['Clear', 'clear sky']],
  [1, ['Clear', 'mainly clear']],
  [2, ['Clouds', 'partly cloudy']],
  [3, ['Clouds', 'overcast']],
  [45, ['Fog', 'fog']],
  [48, ['Fog', 'depositing rime fog']],
  [51, ['Drizzle', 'light drizzle']],
  [53, ['Drizzle', 'moderate drizzle']],
  [55, ['Drizzle', 'dense drizzle']],
  [56, ['Drizzle', 'light freezing drizzle']],
  [57, ['Drizzle', 'dense freezing drizzle']],
  [61, ['Rain', 'slight rain']],
  [63, ['Rain', 'moderate rain']],
  [65, ['Rain', 'heavy rain']],
  [66, ['Rain', 'light freezing rain']],
  [67, ['Rain', 'heavy freezing rain']],
  [71, ['Snow', 'slight snowfall']],
  [73, ['Snow', 'moderate snowfall']],
  [75, ['Snow', 'heavy snowfall']],
  [77, ['Snow', 'snow grains']],
  [80, ['Rain', 'slight rain showers']],
  [81, ['Rain', 'moderate rain showers']],
  [82, ['Rain', 'violent rain showers']],
  [85, ['Snow', 'slight snow showers']],
  [86, ['Snow', 'heavy snow showers']],
  [95, ['Thunderstorm', 'thunderstorm']],
  [96, ['Thunderstorm', 'thunderstorm with slight hail']],
  [99, ['Thunderstorm', 'thunderstorm with heavy hail']]
]);

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Weather service returned an error (${response.status}). Please try again.`);
  }
  return response.json();
}

function toUnixSeconds(value, utcOffsetSeconds) {
  return value ? Math.floor((Date.parse(`${value}Z`) - utcOffsetSeconds * 1000) / 1000) : null;
}

function getLocationName(location) {
  return [location.name, location.admin1].filter(Boolean).join(', ');
}

export async function getWeatherInfo(location, signal) {
  let coordinates = location;
  let city = '';
  let country = '';

  if (typeof location === 'string') {
    const searchParams = new URLSearchParams({
      name: location,
      count: '1',
      language: 'en',
      format: 'json'
    });
    const search = await fetchJson(`${GEOCODING_URL}?${searchParams}`, signal);
    const match = search.results?.[0];
    if (!match) {
      throw new Error(`We couldn't find “${location}”. Check the spelling and try again.`);
    }
    coordinates = { latitude: match.latitude, longitude: match.longitude };
    city = getLocationName(match);
    country = match.country_code ?? '';
  }

  const params = new URLSearchParams({
    latitude: String(coordinates.latitude ?? coordinates.lat),
    longitude: String(coordinates.longitude ?? coordinates.lon),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'weather_code',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m'
    ].join(','),
    hourly: 'visibility',
    daily: 'temperature_2m_max,temperature_2m_min,sunrise,sunset',
    timezone: 'auto',
    forecast_days: '1',
    wind_speed_unit: 'ms'
  });
  const data = await fetchJson(`${FORECAST_URL}?${params}`, signal);
  const current = data.current;
  const [condition, description] = WEATHER_CODES.get(current?.weather_code) ?? [];
  if (!condition || !Number.isFinite(current?.temperature_2m)) {
    throw new Error('The weather service returned incomplete data. Please try another city.');
  }
  const visibilityIndex = data.hourly?.time?.indexOf(current.time) ?? -1;

  return {
    city: city || 'Your location',
    country,
    temperature: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    minTemperature: data.daily?.temperature_2m_min?.[0],
    maxTemperature: data.daily?.temperature_2m_max?.[0],
    humidity: current.relative_humidity_2m,
    pressure: current.surface_pressure,
    windSpeed: current.wind_speed_10m,
    windDirection: current.wind_direction_10m,
    visibility: visibilityIndex >= 0 ? data.hourly.visibility?.[visibilityIndex] ?? null : null,
    description,
    condition,
    sunrise: toUnixSeconds(data.daily?.sunrise?.[0], data.utc_offset_seconds),
    sunset: toUnixSeconds(data.daily?.sunset?.[0], data.utc_offset_seconds),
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
