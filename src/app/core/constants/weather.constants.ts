/**
 * Constantes de la aplicación
 * Implementa el patrón Constants/Configuration Object
 */

import { WeatherCondition, WeatherTheme, WeatherThemeConfig } from '../models/weather.model';

/**
 * Mapeo de condiciones climáticas a temas visuales
 * Implementa el patrón Strategy mediante configuración
 */
export const WEATHER_THEME_MAP: ReadonlyMap<WeatherCondition, WeatherTheme> = new Map([
  ['Clear', 'sunny'],
  ['Clouds', 'cloudy'],
  ['Rain', 'rainy'],
  ['Drizzle', 'rainy'],
  ['Thunderstorm', 'stormy'],
  ['Snow', 'snowy'],
  ['Mist', 'cloudy'],
  ['Smoke', 'cloudy'],
  ['Haze', 'cloudy'],
  ['Dust', 'cloudy'],
  ['Fog', 'cloudy'],
  ['Sand', 'cloudy'],
  ['Ash', 'cloudy'],
  ['Squall', 'stormy'],
  ['Tornado', 'stormy']
]);

/**
 * Configuraciones de temas climáticos
 */
export const WEATHER_THEMES: ReadonlyArray<WeatherThemeConfig> = [
  {
    theme: 'sunny',
    className: 'sunny',
    icon: '☀️',
    description: 'Soleado'
  },
  {
    theme: 'cloudy',
    className: 'cloudy',
    icon: '☁️',
    description: 'Nublado'
  },
  {
    theme: 'rainy',
    className: 'rainy',
    icon: '🌧️',
    description: 'Lluvia'
  },
  {
    theme: 'stormy',
    className: 'stormy',
    icon: '⛈️',
    description: 'Tormenta'
  },
  {
    theme: 'snowy',
    className: 'snowy',
    icon: '❄️',
    description: 'Nieve'
  },
  {
    theme: 'default-weather',
    className: 'default-weather',
    icon: '🌤️',
    description: 'Clima variado'
  }
] as const;

/**
 * Clases CSS para condiciones climáticas
 */
export const WEATHER_CSS_CLASSES: readonly WeatherTheme[] = [
  'sunny',
  'cloudy',
  'rainy',
  'stormy',
  'snowy',
  'default-weather'
] as const;

/**
 * URLs de la API
 */
export const API_ENDPOINTS = {
  CURRENT_WEATHER: '/weather',
  FORECAST: '/forecast',
  ICON: 'https://openweathermap.org/img/wn'
} as const;

/**
 * Configuración de caché
 */
export const CACHE_CONFIG = {
  WEATHER_KEY_PREFIX: 'weather_',
  FORECAST_KEY_PREFIX: 'forecast_',
  DEFAULT_TTL: 300000 // 5 minutos
} as const;

/**
 * Límites y validaciones
 */
export const VALIDATION = {
  MIN_CITY_LENGTH: 2,
  MAX_CITY_LENGTH: 100,
  FORECAST_ITEMS_LIMIT: 5
} as const;

