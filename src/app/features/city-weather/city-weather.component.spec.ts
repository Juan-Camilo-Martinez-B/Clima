import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WeatherComponent } from './city-weather.component';
import { WeatherService } from '../../core/services/weather.service';
import { WeatherThemeService } from '../../core/services/weather-theme.service';
import { LoggerService } from '../../core/services/logger.service';
import { of, throwError } from 'rxjs';
import { WeatherApiError, ErrorType } from '../../core/models/api-error.model';

describe('WeatherComponent', () => {
  let component: WeatherComponent;
  let fixture: ComponentFixture<WeatherComponent>;
  let weatherService: jasmine.SpyObj<WeatherService>;
  let themeService: jasmine.SpyObj<WeatherThemeService>;
  let loggerService: jasmine.SpyObj<LoggerService>;

  beforeEach(async () => {
    const weatherServiceSpy = jasmine.createSpyObj('WeatherService', [
      'getCurrentWeather',
      'getForecast',
      'getWeatherIconUrl'
    ]);
    const themeServiceSpy = jasmine.createSpyObj('WeatherThemeService', [
      'applyWeatherTheme',
      'clearThemes'
    ]);
    const loggerServiceSpy = jasmine.createSpyObj('LoggerService', [
      'info',
      'warn',
      'error'
    ]);

    await TestBed.configureTestingModule({
      imports: [WeatherComponent],
      providers: [
        { provide: WeatherService, useValue: weatherServiceSpy },
        { provide: WeatherThemeService, useValue: themeServiceSpy },
        { provide: LoggerService, useValue: loggerServiceSpy }
      ]
    }).compileComponents();

    weatherService = TestBed.inject(WeatherService) as jasmine.SpyObj<WeatherService>;
    themeService = TestBed.inject(WeatherThemeService) as jasmine.SpyObj<WeatherThemeService>;
    loggerService = TestBed.inject(LoggerService) as jasmine.SpyObj<LoggerService>;

    fixture = TestBed.createComponent(WeatherComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty state', () => {
    expect(component.city()).toBe('');
    expect(component.weatherData()).toBeNull();
    expect(component.forecastData()).toEqual([]);
    expect(component.errorMessage()).toBe('');
    expect(component.loading()).toBeFalse();
  });

  it('should show error when city is empty', () => {
    component.city.set('');
    component.getWeather();
    
    expect(component.errorMessage()).toBe('Por favor ingresa una ciudad');
    expect(weatherService.getCurrentWeather).not.toHaveBeenCalled();
  });

  it('should handle successful weather fetch', () => {
    const mockWeather = {
      cityName: 'Madrid',
      country: 'ES',
      temperature: 20,
      feelsLike: 19,
      description: 'clear sky',
      condition: 'Clear' as const,
      humidity: 50,
      windSpeed: 10,
      pressure: 1013,
      icon: '01d',
      timestamp: new Date()
    };

    weatherService.getCurrentWeather.and.returnValue(of(mockWeather));
    weatherService.getForecast.and.returnValue(of([]));

    component.city.set('Madrid');
    component.getWeather();

    expect(weatherService.getCurrentWeather).toHaveBeenCalledWith('Madrid');
    expect(component.weatherData()).toEqual(mockWeather);
    expect(component.loading()).toBeFalse();
  });
});

