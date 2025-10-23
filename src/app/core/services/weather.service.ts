import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { map, catchError, tap, shareReplay } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  WeatherApiResponse,
  ForecastApiResponse,
  CurrentWeather,
  SimpleForecast,
  WeatherCondition
} from '../models/weather.model';
import { WeatherApiError, ErrorType } from '../models/api-error.model';
import { CacheService } from './cache.service';
import { LoggerService } from './logger.service';
import { API_ENDPOINTS, CACHE_CONFIG, VALIDATION } from '../constants/weather.constants';

/**
 * Servicio principal de datos meteorológicos
 * Implementa los patrones:
 * - Singleton (providedIn: 'root')
 * - Repository (abstrae el acceso a datos)
 * - Adapter (transforma DTOs de la API a modelos del dominio)
 * - Cache-Aside (caché con invalidación)
 */
@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  private readonly baseUrl = environment.weatherApi.baseUrl;
  private readonly apiKey = environment.weatherApi.apiKey;
  private readonly units = environment.weatherApi.defaultUnits;
  private readonly lang = environment.weatherApi.defaultLang;

  // Caché de observables en vuelo (evita múltiples peticiones simultáneas)
  private inflightRequests = new Map<string, Observable<any>>();

  constructor(
    private http: HttpClient,
    private cache: CacheService,
    private logger: LoggerService
  ) {}

  /**
   * Obtiene el clima actual de una ciudad
   * Implementa patrón Cache-Aside
   */
  getCurrentWeather(city: string): Observable<CurrentWeather> {
    // Validación
    const validationError = this.validateCityName(city);
    if (validationError) {
      return throwError(() => validationError);
    }

    const normalizedCity = city.trim().toLowerCase();
    const cacheKey = `${CACHE_CONFIG.WEATHER_KEY_PREFIX}${normalizedCity}`;

    // Intenta obtener del caché
    const cached = this.cache.get<CurrentWeather>(cacheKey);
    if (cached) {
      this.logger.info(`Weather data served from cache: ${city}`);
      return of(cached);
    }

    // Verifica si hay una petición en vuelo
    const inflight = this.inflightRequests.get(cacheKey);
    if (inflight) {
      this.logger.debug(`Reusing inflight request: ${city}`);
      return inflight;
    }

    // Crea nueva petición
    const url = `${this.baseUrl}${API_ENDPOINTS.CURRENT_WEATHER}`;
    const params = this.buildParams({ q: city });

    const request$ = this.http.get<WeatherApiResponse>(url, { params }).pipe(
      map(response => this.adaptWeatherResponse(response)),
      tap(weather => {
        this.cache.set(cacheKey, weather);
        this.logger.info(`Weather data fetched and cached: ${city}`);
      }),
      catchError(error => this.handleError(error, city)),
      shareReplay(1), // Comparte el resultado con múltiples suscriptores
      tap({
        finalize: () => {
          // Limpia la petición en vuelo cuando termina
          this.inflightRequests.delete(cacheKey);
        }
      })
    );

    this.inflightRequests.set(cacheKey, request$);
    return request$;
  }

  /**
   * Obtiene el pronóstico extendido de una ciudad
   */
  getForecast(city: string, limit: number = VALIDATION.FORECAST_ITEMS_LIMIT): Observable<SimpleForecast[]> {
    const validationError = this.validateCityName(city);
    if (validationError) {
      return throwError(() => validationError);
    }

    const normalizedCity = city.trim().toLowerCase();
    const cacheKey = `${CACHE_CONFIG.FORECAST_KEY_PREFIX}${normalizedCity}`;

    // Intenta obtener del caché
    const cached = this.cache.get<SimpleForecast[]>(cacheKey);
    if (cached) {
      this.logger.info(`Forecast data served from cache: ${city}`);
      return of(cached);
    }

    const url = `${this.baseUrl}${API_ENDPOINTS.FORECAST}`;
    const params = this.buildParams({ q: city });

    return this.http.get<ForecastApiResponse>(url, { params }).pipe(
      map(response => this.adaptForecastResponse(response, limit)),
      tap(forecast => {
        this.cache.set(cacheKey, forecast);
        this.logger.info(`Forecast data fetched and cached: ${city}`);
      }),
      catchError(error => this.handleError(error, city))
    );
  }

  /**
   * Obtiene la URL del icono del clima
   */
  getWeatherIconUrl(icon: string): string {
    return `${API_ENDPOINTS.ICON}/${icon}@2x.png`;
  }

  /**
   * Limpia el caché de una ciudad específica
   */
  clearCityCache(city: string): void {
    const normalizedCity = city.trim().toLowerCase();
    this.cache.delete(`${CACHE_CONFIG.WEATHER_KEY_PREFIX}${normalizedCity}`);
    this.cache.delete(`${CACHE_CONFIG.FORECAST_KEY_PREFIX}${normalizedCity}`);
    this.logger.info(`Cache cleared for city: ${city}`);
  }

  /**
   * Limpia todo el caché del servicio
   */
  clearAllCache(): void {
    this.cache.clear();
  }

  /**
   * Construye los parámetros HTTP comunes
   */
  private buildParams(additionalParams: Record<string, string>): HttpParams {
    let params = new HttpParams()
      .set('appid', this.apiKey)
      .set('units', this.units)
      .set('lang', this.lang);

    Object.entries(additionalParams).forEach(([key, value]) => {
      params = params.set(key, value);
    });

    return params;
  }

  /**
   * Adapta la respuesta de la API al modelo del dominio
   * Implementa el patrón Adapter
   */
  private adaptWeatherResponse(response: WeatherApiResponse): CurrentWeather {
    return {
      cityName: response.name,
      country: response.sys.country,
      temperature: Math.round(response.main.temp),
      feelsLike: Math.round(response.main.feels_like),
      description: response.weather[0]?.description || 'Sin descripción',
      condition: response.weather[0]?.main as WeatherCondition || 'Clear',
      humidity: response.main.humidity,
      windSpeed: Math.round(response.wind.speed * 3.6), // m/s a km/h
      pressure: response.main.pressure,
      icon: response.weather[0]?.icon || '01d',
      timestamp: new Date(response.dt * 1000)
    };
  }

  /**
   * Adapta la respuesta del pronóstico al modelo del dominio
   */
  private adaptForecastResponse(response: ForecastApiResponse, limit: number): SimpleForecast[] {
    return response.list
      .slice(0, limit)
      .map(item => ({
        dateTime: new Date(item.dt * 1000),
        temperature: Math.round(item.main.temp),
        description: item.weather[0]?.description || 'Sin descripción',
        icon: item.weather[0]?.icon || '01d',
        precipitation: Math.round((item.pop || 0) * 100),
        condition: item.weather[0]?.main as WeatherCondition || 'Clear'
      }));
  }

  /**
   * Valida el nombre de la ciudad
   */
  private validateCityName(city: string): WeatherApiError | null {
    if (!city || !city.trim()) {
      return new WeatherApiError(
        ErrorType.VALIDATION,
        'El nombre de la ciudad es requerido'
      );
    }

    const trimmed = city.trim();
    if (trimmed.length < VALIDATION.MIN_CITY_LENGTH) {
      return new WeatherApiError(
        ErrorType.VALIDATION,
        `El nombre debe tener al menos ${VALIDATION.MIN_CITY_LENGTH} caracteres`
      );
    }

    if (trimmed.length > VALIDATION.MAX_CITY_LENGTH) {
      return new WeatherApiError(
        ErrorType.VALIDATION,
        `El nombre no puede exceder ${VALIDATION.MAX_CITY_LENGTH} caracteres`
      );
    }

    return null;
  }

  /**
   * Manejo centralizado de errores
   */
  private handleError(error: any, context?: string): Observable<never> {
    this.logger.error(`Weather API error${context ? ` for ${context}` : ''}`, error);

    let apiError: WeatherApiError;

    if (error instanceof HttpErrorResponse) {
      apiError = WeatherApiError.fromHttpError(error.status, error.message);
    } else if (error instanceof WeatherApiError) {
      apiError = error;
    } else {
      apiError = new WeatherApiError(
        ErrorType.UNKNOWN,
        'Ocurrió un error inesperado',
        undefined,
        error
      );
    }

    return throwError(() => apiError);
  }
}

