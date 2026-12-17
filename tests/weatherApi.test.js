import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { getWeatherInfo } from '../src/weatherApi.js';

const originalFetch = globalThis.fetch;
const weatherResponse = {
  name: 'New Delhi',
  sys: { country: 'IN', sunrise: 1734399360, sunset: 1734439980 },
  weather: [{ main: 'Clouds', description: 'scattered clouds', icon: '03d' }],
  main: {
    temp: 21.5,
    feels_like: 20.8,
    temp_min: 19.2,
    temp_max: 23.1,
    humidity: 58,
    pressure: 1012
  },
  wind: { speed: 3.2, deg: 240 },
  visibility: 10000
};

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test('maps city weather data and requests metric units', async () => {
  let requestUrl;
  globalThis.fetch = async (url) => {
    requestUrl = new URL(url);
    return { ok: true, json: async () => weatherResponse };
  };

  const weather = await getWeatherInfo('New Delhi', 'test-key');

  assert.equal(requestUrl.searchParams.get('q'), 'New Delhi');
  assert.equal(requestUrl.searchParams.get('units'), 'metric');
  assert.equal(requestUrl.searchParams.get('appid'), 'test-key');
  assert.equal(weather.city, 'New Delhi');
  assert.equal(weather.country, 'IN');
  assert.equal(weather.temperature, 21.5);
  assert.equal(weather.windSpeed, 3.2);
  assert.equal(weather.visibility, 10000);
});

test('uses coordinates for location-based weather', async () => {
  let requestUrl;
  globalThis.fetch = async (url) => {
    requestUrl = new URL(url);
    return { ok: true, json: async () => weatherResponse };
  };

  await getWeatherInfo({ lat: 28.6, lon: 77.2 }, 'test-key');

  assert.equal(requestUrl.searchParams.get('lat'), '28.6');
  assert.equal(requestUrl.searchParams.get('lon'), '77.2');
  assert.equal(requestUrl.searchParams.has('q'), false);
});

test('reports missing or invalid keys and unknown cities', async () => {
  let status = 404;
  globalThis.fetch = async () => ({ ok: false, status });

  await assert.rejects(getWeatherInfo('Unknown City', 'test-key'), /couldn't find/);
  await assert.rejects(getWeatherInfo('New Delhi', ''), /API key/);
  status = 401;
  await assert.rejects(getWeatherInfo('New Delhi', 'invalid-key'), /API key is invalid/);
});

test('surfaces network failures to the caller', async () => {
  const networkError = new TypeError('Failed to fetch');
  globalThis.fetch = async () => {
    throw networkError;
  };

  await assert.rejects(getWeatherInfo('New Delhi', 'test-key'), networkError);
});
