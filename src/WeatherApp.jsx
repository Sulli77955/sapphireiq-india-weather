import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Avatar,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Tooltip,
  Typography
} from '@mui/material';
import AccessTimeRounded from '@mui/icons-material/AccessTimeRounded';
import AddLocationAltRounded from '@mui/icons-material/AddLocationAltRounded';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import CloudQueueRounded from '@mui/icons-material/CloudQueueRounded';
import LocationOnRounded from '@mui/icons-material/LocationOnRounded';
import MyLocationRounded from '@mui/icons-material/MyLocationRounded';
import RefreshRounded from '@mui/icons-material/RefreshRounded';
import WbSunnyRounded from '@mui/icons-material/WbSunnyRounded';
import SearchBox from './components/SearchBox.jsx';
import WeatherInfo from './components/WeatherInfo.jsx';
import { getWeatherInfo } from './weatherApi.js';

const DEFAULT_CITY = 'New Delhi';
const INDIAN_CITIES = ['Mumbai', 'Bengaluru', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Jaipur', 'Ahmedabad'];
const HISTORY_STORAGE_KEY = 'monsoon-weather-searches';

function readSearchHistory() {
  const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
  if (!saved) return [];
  const values = saved.split('|').filter(Boolean);
  return [...new Set(values)].slice(0, 5);
}

function getGreeting() {
  const hour = Number(new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    hourCycle: 'h23'
  }).format(new Date()));
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function WeatherApp() {
  const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY?.trim() ?? '';
  const [query, setQuery] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [unit, setUnit] = useState('C');
  const [history, setHistory] = useState(readSearchHistory);
  const historyRef = useRef(history);
  const [geoMessage, setGeoMessage] = useState('');
  const requestController = useRef(null);
  const lastCity = useRef(DEFAULT_CITY);
  const greeting = useMemo(getGreeting, []);

  function rememberCity(city) {
    const nextHistory = [city, ...historyRef.current.filter((item) => item.toLowerCase() !== city.toLowerCase())].slice(0, 5);
    historyRef.current = nextHistory;
    setHistory(nextHistory);
    localStorage.setItem(HISTORY_STORAGE_KEY, nextHistory.join('|'));
  }

  const updateInfo = useCallback(async (city) => {
    if (!apiKey) {
      setError('Add your OpenWeatherMap API key to .env.local to load live weather.');
      return;
    }
    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    lastCity.current = city;
    setLoading(true);
    setError('');
    setGeoMessage('');

    try {
      const result = await getWeatherInfo(city, apiKey, controller.signal);
      setWeather(result);
      rememberCity(result.city);
      setQuery('');
    } catch (requestError) {
      if (requestError.name === 'AbortError') return;
      console.error('Unable to fetch weather:', requestError);
      setWeather(null);
      setError(requestError instanceof Error ? requestError.message : 'Something went wrong while loading the weather.');
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [apiKey]);

  useEffect(() => {
    if (apiKey) void updateInfo(DEFAULT_CITY);
    return () => requestController.current?.abort();
  }, [apiKey, updateInfo]);

  function selectCity(city) {
    setQuery(city);
    void updateInfo(city);
  }

  function useMyLocation() {
    if (!apiKey) {
      setError('Add your OpenWeatherMap API key to .env.local to load live weather.');
      return;
    }
    if (!navigator.geolocation) {
      setGeoMessage('Location is not supported by this browser. Search for a city instead.');
      return;
    }
    requestController.current?.abort();
    setLoading(true);
    setError('');
    setGeoMessage('Finding your location…');
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        requestController.current?.abort();
        const controller = new AbortController();
        requestController.current = controller;
        try {
          const result = await getWeatherInfo({ lat: coords.latitude, lon: coords.longitude }, apiKey, controller.signal);
          setWeather(result);
          rememberCity(result.city);
          setGeoMessage('');
        } catch (requestError) {
          if (requestError.name !== 'AbortError') {
            console.error('Unable to fetch local weather:', requestError);
            setWeather(null);
            setError(requestError instanceof Error ? requestError.message : 'Could not load weather for your location.');
            setGeoMessage('');
          }
        } finally {
          if (!controller.signal.aborted) setLoading(false);
        }
      },
      (locationError) => {
        setLoading(false);
        setGeoMessage(locationError.code === locationError.PERMISSION_DENIED
          ? 'Location permission was denied. Search for an Indian city instead.'
          : 'Could not determine your location. Please search for a city.');
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }

  const conditionClass = weather?.temperature <= 0
    ? 'frost'
    : weather?.condition?.toLowerCase().replace(/\s+/g, '-') ?? 'default-sky';

  return (
    <div className={`app-shell ${conditionClass}`}>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="ambient ambient-three" />

      <div className="app-container">
        <header className="app-header">
          <a className="brand" href="#home" aria-label="Monsoon weather home">
            <span className="brand-mark"><WbSunnyRounded /></span>
            <span className="brand-name">monsoon<span>.</span><small>INDIA WEATHER</small></span>
          </a>
          <div className="header-right">
            <span className="header-clock"><AccessTimeRounded /> <span>IST · UTC +5:30</span></span>
            <Chip className="india-chip" label={<><span>🇮🇳</span> India</>} />
            <Avatar className="profile-avatar">IN</Avatar>
          </div>
        </header>

        <main id="home">
          <section className="welcome-row">
            <div>
              <Typography className="welcome-eyebrow"><span className="welcome-sparkle">✦</span> YOUR LOCAL SKY, RIGHT NOW</Typography>
              <Typography component="h1" className="welcome-title">{greeting}, <em>India.</em></Typography>
              <Typography className="welcome-subtitle">A little sunshine, a little rain — stay one step ahead of the day.</Typography>
            </div>
            <Tooltip title={apiKey ? 'Use your current location' : 'Add an OpenWeatherMap key first'}>
              <span>
                <Button
                  className="location-button"
                  variant="outlined"
                  startIcon={<MyLocationRounded />}
                  onClick={useMyLocation}
                  disabled={loading || !apiKey}
                >
                  Use my location
                </Button>
              </span>
            </Tooltip>
          </section>

          <section className="search-section" aria-label="Find a city">
            <SearchBox value={query} onChange={setQuery} onSearch={updateInfo} loading={loading} ready={Boolean(apiKey)} />
            <div className="city-suggestions">
              <span className="suggestion-label"><LocationOnRounded /> POPULAR</span>
              {INDIAN_CITIES.map((city) => (
                <Button
                  key={city}
                  className="city-chip"
                  onClick={() => selectCity(city)}
                  disabled={loading || !apiKey}
                >
                  {city}
                </Button>
              ))}
            </div>
          </section>

          {geoMessage && <Alert className="geo-alert" severity="info" icon={<AddLocationAltRounded />}>{geoMessage}</Alert>}
          {!apiKey && (
            <Alert className="api-alert" severity="warning" icon={<CloudQueueRounded />}>
              <strong>Connect your weather key to get live conditions.</strong>
              <span> Add <code>VITE_OPENWEATHER_API_KEY</code> to <code>.env.local</code>, then restart the app. See the README for setup.</span>
            </Alert>
          )}
          {error && (
            <Alert
              className="weather-alert"
              severity="error"
              action={<Button color="inherit" size="small" onClick={() => void updateInfo(lastCity.current)}>Retry</Button>}
            >
              {error}
            </Alert>
          )}

          <section className="weather-section" aria-live="polite">
            <div className="section-title-row">
              <div>
                <Typography className="section-overline">TODAY’S SNAPSHOT</Typography>
                <Typography component="h2" className="section-title">
                  {weather ? `Weather in ${weather.city}` : 'Your weather at a glance'}
                </Typography>
              </div>
              {weather && (
                <Button className="refresh-button" startIcon={<RefreshRounded />} onClick={() => void updateInfo(weather.city)} disabled={loading}>
                  Refresh
                </Button>
              )}
            </div>

            {weather || loading
              ? <WeatherInfo weather={weather} unit={unit} onUnitChange={setUnit} loading={loading} />
              : (
                <Card className="glass-card empty-weather" elevation={0}>
                  <CardContent>
                    <div className="empty-icon"><WbSunnyRounded /></div>
                    <Typography component="h3">The sky is yours to explore.</Typography>
                    <Typography className="empty-copy">
                      Search for a city to see its current temperature, wind, humidity and more — all in one place.
                    </Typography>
                    <Button className="empty-action" endIcon={<ArrowForwardRounded />} onClick={() => selectCity(DEFAULT_CITY)} disabled={!apiKey}>
                      Start with New Delhi
                    </Button>
                  </CardContent>
                </Card>
              )}
          </section>

          {history.length > 0 && (
            <section className="history-section" aria-label="Recent searches">
              <div className="history-heading"><Typography>Recent places</Typography><span>YOUR SEARCH HISTORY</span></div>
              <div className="history-list">
                {history.map((city) => (
                  <Button key={city} className="history-item" onClick={() => selectCity(city)} disabled={loading}>
                    <LocationOnRounded /><span>{city}</span><ArrowForwardRounded />
                  </Button>
                ))}
              </div>
            </section>
          )}
        </main>

        <footer className="app-footer">
          <span><span className="footer-sun">☼</span> Made for the many moods of India.</span>
          <span>Weather data by OpenWeatherMap <span className="footer-divider">·</span> Temperatures in °C</span>
        </footer>
      </div>
      {loading && <CircularProgress className="page-progress" size={22} aria-label="Loading weather data" />}
    </div>
  );
}
