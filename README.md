# Monsoon — Indian Weather

A React and Material UI weather dashboard for Indian cities. The app uses the OpenWeatherMap Current Weather API, controlled search, reusable weather presentation, live location, dynamic weather visuals, error handling, and Celsius/Fahrenheit conversion.

## Run locally

1. Create an API key at [OpenWeatherMap](https://openweathermap.org/api).
2. Copy `.env.example` to `.env.local` and replace the placeholder with your key:

   ```env
   VITE_OPENWEATHER_API_KEY=your_openweathermap_api_key
   ```

3. Install dependencies and start Vite:

   ```bash
   npm install
   npm run dev
   ```

Restart Vite after changing `.env.local`. The app loads New Delhi by default.

## Student project modules

This project follows the guide's six modules:

1. Material UI components and icons.
2. A controlled, validated city-search form.
3. OpenWeatherMap API integration with wind, country, and network error handling.
4. A reusable weather information card with responsive metrics.
5. Centralized application state, default-city loading, and a last-updated time.
6. Conditional weather icons and backgrounds, API error alerts, frost styling, and temperature-unit conversion.

## Deploy to Vercel

Import the project into Vercel. Vercel detects Vite automatically; use `npm run build` and `dist` if prompted. Add `VITE_OPENWEATHER_API_KEY` under **Project Settings → Environment Variables**, then redeploy.

Vite exposes `VITE_` variables in browser code. Treat this provider key as public, restrict it in your OpenWeatherMap account where possible, and use a server-side proxy if you need to keep API credentials private.
