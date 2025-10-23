/**
 * Modelos de dominio para datos meteorológicos
 * Implementa el patrón Data Transfer Object (DTO)
 */

export interface Coordinates {
  lon: number;
  lat: number;
}

export interface Weather {
  id: number;
  main: WeatherCondition;
  description: string;
  icon: string;
}

export type WeatherCondition = 
  | 'Clear' 
  | 'Clouds' 
  | 'Rain' 
  | 'Drizzle' 
  | 'Thunderstorm' 
  | 'Snow' 
  | 'Mist' 
  | 'Smoke' 
  | 'Haze' 
  | 'Dust' 
  | 'Fog' 
  | 'Sand' 
  | 'Ash' 
  | 'Squall' 
  | 'Tornado';

export interface MainWeatherData {
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  pressure: number;
  humidity: number;
  sea_level?: number;
  grnd_level?: number;
}

export interface Wind {
  speed: number;
  deg: number;
  gust?: number;
}

export interface Clouds {
  all: number;
}

export interface Sys {
  type?: number;
  id?: number;
  country: string;
  sunrise: number;
  sunset: number;
}

export interface Rain {
  '1h'?: number;
  '3h'?: number;
}

export interface Snow {
  '1h'?: number;
  '3h'?: number;
}

/**
 * Respuesta completa de la API para clima actual
 */
export interface WeatherApiResponse {
  coord: Coordinates;
  weather: Weather[];
  base: string;
  main: MainWeatherData;
  visibility: number;
  wind: Wind;
  clouds: Clouds;
  rain?: Rain;
  snow?: Snow;
  dt: number;
  sys: Sys;
  timezone: number;
  id: number;
  name: string;
  cod: number;
}

/**
 * Modelo simplificado para uso en la aplicación
 */
export interface CurrentWeather {
  cityName: string;
  country: string;
  temperature: number;
  feelsLike: number;
  description: string;
  condition: WeatherCondition;
  humidity: number;
  windSpeed: number;
  pressure: number;
  icon: string;
  timestamp: Date;
}

/**
 * Item individual del pronóstico
 */
export interface ForecastItem {
  dt: number;
  main: MainWeatherData;
  weather: Weather[];
  clouds: Clouds;
  wind: Wind;
  visibility: number;
  pop: number; // Probability of precipitation
  rain?: Rain;
  snow?: Snow;
  sys: {
    pod: 'd' | 'n'; // part of day
  };
  dt_txt: string;
}

/**
 * Respuesta completa de la API de pronóstico
 */
export interface ForecastApiResponse {
  cod: string;
  message: number;
  cnt: number;
  list: ForecastItem[];
  city: {
    id: number;
    name: string;
    coord: Coordinates;
    country: string;
    population: number;
    timezone: number;
    sunrise: number;
    sunset: number;
  };
}

/**
 * Pronóstico simplificado para la aplicación
 */
export interface SimpleForecast {
  dateTime: Date;
  temperature: number;
  description: string;
  icon: string;
  precipitation: number;
  condition: WeatherCondition;
}

/**
 * Tipo para el tema visual basado en el clima
 */
export type WeatherTheme = 
  | 'sunny' 
  | 'cloudy' 
  | 'rainy' 
  | 'stormy' 
  | 'snowy' 
  | 'default-weather';

/**
 * Configuración de tema climático
 */
export interface WeatherThemeConfig {
  theme: WeatherTheme;
  className: string;
  icon: string;
  description: string;
}

