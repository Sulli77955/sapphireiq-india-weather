import AirRounded from '@mui/icons-material/AirRounded';
import AcUnitRounded from '@mui/icons-material/AcUnitRounded';
import CloudRounded from '@mui/icons-material/CloudRounded';
import GrainRounded from '@mui/icons-material/GrainRounded';
import ThunderstormRounded from '@mui/icons-material/ThunderstormRounded';
import WaterDropRounded from '@mui/icons-material/WaterDropRounded';
import WbCloudyRounded from '@mui/icons-material/WbCloudyRounded';
import WbSunnyRounded from '@mui/icons-material/WbSunnyRounded';
import {
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Skeleton,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import { formatIndianTime, getWindDirection } from '../weatherApi.js';

function getWeatherIcon(condition, temperature, className = '') {
  const value = condition?.toLowerCase() ?? '';
  const iconProps = { className, 'aria-hidden': true };
  if (temperature <= 0) return <AcUnitRounded {...iconProps} />;
  if (value.includes('thunder')) return <ThunderstormRounded {...iconProps} />;
  if (value.includes('snow')) return <AcUnitRounded {...iconProps} />;
  if (value.includes('rain') || value.includes('drizzle')) return <GrainRounded {...iconProps} />;
  if (value.includes('cloud')) return value === 'clouds' ? <CloudRounded {...iconProps} /> : <WbCloudyRounded {...iconProps} />;
  if (value.includes('clear')) return <WbSunnyRounded {...iconProps} />;
  return <CloudRounded {...iconProps} />;
}

function displayTemperature(value, unit) {
  const temperature = unit === 'F' ? (value * 9) / 5 + 32 : value;
  return Math.round(temperature);
}

function WeatherMetric({ icon, label, value, detail, tone }) {
  return (
    <Card className={`metric-card metric-${tone}`} elevation={0}>
      <CardContent>
        <div className="metric-heading">
          <span className="metric-icon">{icon}</span>
          <Typography component="span" className="metric-label">{label}</Typography>
        </div>
        <Typography className="metric-value">{value}</Typography>
        <Typography className="metric-detail">{detail}</Typography>
      </CardContent>
    </Card>
  );
}

export default function WeatherInfo({ weather, unit, onUnitChange, loading }) {
  if (loading) {
    return (
      <div className="weather-layout" aria-label="Loading weather">
        <Card className="glass-card current-card loading-card" elevation={0}>
          <CardContent>
            <Skeleton width={150} />
            <Skeleton variant="circular" width={76} height={76} className="loading-icon" />
            <Skeleton width="48%" height={76} />
            <Skeleton width="36%" />
          </CardContent>
        </Card>
        <div className="metrics-grid">
          {[1, 2, 3, 4].map((item) => <Skeleton className="metric-skeleton" key={item} variant="rounded" />)}
        </div>
        <CircularProgress className="loading-indicator" size={28} aria-label="Loading current weather" />
      </div>
    );
  }

  if (!weather) return null;

  const windKmh = Math.round(weather.windSpeed * 3.6);
  const localUpdated = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date(weather.receivedAt));

  const temperatureClass = weather.temperature > 30
    ? 'temperature-hot'
    : weather.temperature < 10
      ? 'temperature-cold'
      : '';
  const conditionClass = weather.temperature <= 0 ? 'condition-frost' : `condition-${weather.condition.toLowerCase()}`;

  return (
    <div className="weather-layout">
      <Card className={`glass-card current-card ${conditionClass}`} elevation={0}>
        <CardContent className="current-card-content">
          <div className="current-card-top">
            <Chip
              className="live-chip"
              size="small"
              label={<><span className="live-dot" /> LIVE WEATHER</>}
            />
            <ToggleButtonGroup
              size="small"
              exclusive
              value={unit}
              onChange={(_, nextUnit) => nextUnit && onUnitChange(nextUnit)}
              aria-label="Temperature unit"
              className="unit-toggle"
            >
              <ToggleButton value="C" aria-label="Celsius">°C</ToggleButton>
              <ToggleButton value="F" aria-label="Fahrenheit">°F</ToggleButton>
            </ToggleButtonGroup>
          </div>
          <div className="location-line">
            <span className="location-pin">⌖</span>
            <Typography component="h2" className="city-name">{weather.city}</Typography>
            {weather.country === 'IN' && <span className="india-flag" aria-label="India">🇮🇳</span>}
            {weather.country && <span className="country-code">{weather.country}</span>}
          </div>
          <Typography className="local-date">
            {new Intl.DateTimeFormat('en-IN', {
              timeZone: 'Asia/Kolkata',
              weekday: 'long',
              day: 'numeric',
              month: 'long'
            }).format(new Date())}
            <span> · Last updated IST {localUpdated}</span>
          </Typography>
          <div className="temperature-row">
            <div className="weather-symbol-wrap">{getWeatherIcon(weather.condition, weather.temperature, 'weather-symbol')}</div>
            <div className="temperature-block">
              <Typography component="p" className={`temperature-number ${temperatureClass}`}>
                {displayTemperature(weather.temperature, unit)}<sup>°{unit}</sup>
              </Typography>
              <Typography className="weather-description">
                {weather.description.charAt(0).toUpperCase() + weather.description.slice(1)}
              </Typography>
            </div>
          </div>
          <Divider className="current-divider" />
          <div className="temperature-range">
            <span><WbSunnyRounded /> Feels like <b>{displayTemperature(weather.feelsLike, unit)}°</b></span>
            <span><span className="range-arrow">↧</span> Low <b>{displayTemperature(weather.minTemperature, unit)}°</b></span>
            <span><span className="range-arrow range-up">↟</span> High <b>{displayTemperature(weather.maxTemperature, unit)}°</b></span>
          </div>
          <Box className="sunset-line">
            <span>☼ &nbsp; SUNRISE <b>{formatIndianTime(weather.sunrise)}</b></span>
            <span>◒ &nbsp; SUNSET <b>{formatIndianTime(weather.sunset)}</b></span>
          </Box>
        </CardContent>
      </Card>

      <div className="metrics-grid">
        <WeatherMetric
          icon={<WaterDropRounded />}
          label="HUMIDITY"
          value={`${weather.humidity}%`}
          detail="Relative moisture"
          tone="blue"
        />
        <WeatherMetric
          icon={<AirRounded />}
          label="WIND"
          value={`${windKmh} km/h`}
          detail={`${getWindDirection(weather.windDirection)} direction`}
          tone="violet"
        />
        <WeatherMetric
          icon={<span className="pressure-icon">◉</span>}
          label="PRESSURE"
          value={`${weather.pressure} hPa`}
          detail="Atmospheric pressure"
          tone="amber"
        />
        <WeatherMetric
          icon={<WbCloudyRounded />}
          label="VISIBILITY"
          value={weather.visibility === null ? '—' : `${(weather.visibility / 1000).toFixed(1)} km`}
          detail="Across your location"
          tone="mint"
        />
      </div>
    </div>
  );
}
