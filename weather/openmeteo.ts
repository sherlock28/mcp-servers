import fetch from "node-fetch";
import { countryCodes } from "./utils/countryCodes";
import fs from "fs";
import path from "path";

interface GeoResult {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  timezone: string;
}

interface GeoResponse {
  results: GeoResult[];
}

interface WeatherResponse {
  temperature: number;
  windspeed: number;
  winddirection: number;
  weathercode: number;
  time: string;
}

interface WeatherApiResponse {
  current_weather: WeatherResponse;
}

export async function getWeather(query: string): Promise<{ geo: GeoResult; weather: WeatherResponse }> {
  logDebug("ORIGINAL_QUERY", query);

  // Split city and country
  const [cityPart, countryPart] = query.split(",").map(s => s.trim());
  logDebug("CITY_PART", cityPart);
  logDebug("COUNTRY_PART", countryPart);

  const cityQuery = cityPart.replace(/\s+/g, "+");

  // Search countryCode
  let countryCode: string | undefined;
  if (countryPart) {
    for (const key in countryCodes) {
      if (key.toLowerCase() === countryPart.toLowerCase()) {
        countryCode = countryCodes[key];
        break;
      }
    }
  }
  logDebug("RESOLVED_COUNTRY_CODE", countryCode);

  // Build geocoding URL
  let geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${cityQuery}&count=10&language=es&format=json`;
  if (countryCode) {
    geoUrl += `&countryCode=${countryCode}`;
  }
  logDebug("GEO_URL", geoUrl);

  // Fetch geocoding
  const geoRes = await fetch(geoUrl);
  if (!geoRes.ok) throw new Error(`Error fetching geocoding: ${geoRes.status}`);
  const geoData = (await geoRes.json()) as GeoResponse;
  logDebug("GEO_RESULTS_COUNT", geoData.results?.length ?? 0);

  if (!geoData.results || geoData.results.length === 0) throw new Error(`City not found: ${query}`);
  const geo = geoData.results[0];
  logDebug("GEO_SELECTED", geo);

  // Fetch weather
  const weatherRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${geo.latitude}&longitude=${geo.longitude}&current_weather=true&timezone=${geo.timezone}`
  );
  if (!weatherRes.ok) throw new Error(`Error fetching weather: ${weatherRes.status}`);
  const weatherData = (await weatherRes.json()) as WeatherApiResponse;

  if (!weatherData.current_weather) throw new Error("No current weather data available");

  logDebug("WEATHER_FETCHED", weatherData.current_weather);

  return { geo, weather: weatherData.current_weather };
}

function logDebug(message: string, data?: any) {
  const debugFile = path.join(process.cwd(), "weather_debug.log");
  
  const line =
    `${new Date().toISOString()} ${message}` +
    (data !== undefined ? `: ${typeof data === "string" ? data : JSON.stringify(data, null, 2)}` : "") +
    "\n";
  fs.appendFileSync(debugFile, line);
}
