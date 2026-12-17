# Monsoon — Indian Weather

A React and Material UI weather dashboard for Indian cities. It uses Open-Meteo's free geocoding and forecast APIs, controlled city search, reusable weather presentation, browser location, dynamic weather visuals, error handling, and Celsius/Fahrenheit conversion.

## Run locally

No API key or environment configuration is required:

```bash
npm install
npm run dev
```

The app loads New Delhi by default.

## Student project modules

This project follows the guide's six modules:

1. Material UI components and icons.
2. A controlled, validated city-search form.
3. Asynchronous weather API integration with wind, country, and network error handling.
4. A reusable weather information card with responsive metrics.
5. Centralized application state, default-city loading, and a last-updated time.
6. Conditional weather icons and backgrounds, API error alerts, frost styling, and temperature-unit conversion.

## Deploy to Vercel

Import the project into Vercel. Vercel detects Vite automatically; use `npm run build` and `dist` if prompted. No environment variables are required.

Weather and geocoding data are provided by [Open-Meteo](https://open-meteo.com/).
