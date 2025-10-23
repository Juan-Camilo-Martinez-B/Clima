import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  signal,
  computed
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { WeatherService } from '../../core/services/weather.service';
import { WeatherThemeService } from '../../core/services/weather-theme.service';
import { LoggerService } from '../../core/services/logger.service';
import { CurrentWeather, SimpleForecast } from '../../core/models/weather.model';
import { WeatherApiError } from '../../core/models/api-error.model';
import { TemperaturePipe } from '../../shared/pipes/temperature.pipe';
import { WeatherDatePipe } from '../../shared/pipes/weather-date.pipe';
import { WeatherAnimationComponent } from '../../shared/components/weather-animation/weather-animation.component';

/**
 * Componente para consultar clima de ciudades
 * Implementa patrones:
 * - OnPush Change Detection para mejor rendimiento
 * - Signals para estado reactivo
 * - Unsubscribe Pattern para evitar memory leaks
 * - Presentational/Container Pattern
 */
@Component({
  selector: 'app-weather',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    TemperaturePipe,
    WeatherDatePipe,
    WeatherAnimationComponent
  ],
  templateUrl: './city-weather.component.html',
  styleUrls: ['./city-weather.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WeatherComponent implements OnInit, OnDestroy {
  // Signals para estado reactivo (Angular 19)
  readonly city = signal('');
  readonly weatherData = signal<CurrentWeather | null>(null);
  readonly forecastData = signal<SimpleForecast[]>([]);
  readonly errorMessage = signal('');
  readonly loading = signal(false);

  // Computed signals (derivados)
  readonly hasWeatherData = computed(() => this.weatherData() !== null);
  readonly hasForecast = computed(() => this.forecastData().length > 0);
  readonly hasError = computed(() => this.errorMessage().length > 0);

  // Subject para manejo de suscripciones (Unsubscribe Pattern)
  private readonly destroy$ = new Subject<void>();

  constructor(
    private weatherService: WeatherService,
    private themeService: WeatherThemeService,
    private logger: LoggerService
  ) {}

  ngOnInit(): void {
    this.logger.info('WeatherComponent initialized');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.themeService.clearThemes();
    this.logger.info('WeatherComponent destroyed, themes cleared');
  }

  /**
   * Busca el clima de la ciudad ingresada
   */
  getWeather(): void {
    const cityName = this.city().trim();

    if (!cityName) {
      this.errorMessage.set('Por favor ingresa una ciudad');
      this.logger.warn('Empty city input');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.logger.info(`Fetching weather for: ${cityName}`);

    this.weatherService
      .getCurrentWeather(cityName)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (weather) => {
          this.weatherData.set(weather);
          this.loading.set(false);
          this.logger.info('Weather data received', weather);

          // Aplica el tema visual basado en el clima
          this.themeService.applyWeatherTheme(weather.condition);

          // Obtiene el pronóstico
          this.getForecast(cityName);
        },
        error: (error: WeatherApiError) => {
          this.handleError(error);
        }
      });
  }

  /**
   * Obtiene el pronóstico extendido
   */
  private getForecast(cityName: string): void {
    this.weatherService
      .getForecast(cityName)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (forecast) => {
          this.forecastData.set(forecast);
          this.logger.info('Forecast data received', forecast);
        },
        error: (error: WeatherApiError) => {
          this.logger.warn('Failed to fetch forecast', error);
          // No mostramos error al usuario si solo falla el pronóstico
        }
      });
  }

  /**
   * Obtiene la URL del icono del clima
   */
  getWeatherIconUrl(icon: string): string {
    return this.weatherService.getWeatherIconUrl(icon);
  }

  /**
   * Manejo centralizado de errores
   */
  private handleError(error: WeatherApiError): void {
    this.errorMessage.set(error.message);
    this.weatherData.set(null);
    this.forecastData.set([]);
    this.loading.set(false);
    this.themeService.clearThemes();
    this.logger.error('Weather fetch failed', error);
  }

  /**
   * Limpia la búsqueda y el estado
   */
  clearSearch(): void {
    this.city.set('');
    this.weatherData.set(null);
    this.forecastData.set([]);
    this.errorMessage.set('');
    this.themeService.clearThemes();
  }
}

