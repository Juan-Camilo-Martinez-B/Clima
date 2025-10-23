import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { WeatherService } from './weather.service';
import { CacheService } from './cache.service';
import { LoggerService } from './logger.service';

describe('WeatherService', () => {
  let service: WeatherService;
  let httpMock: HttpTestingController;
  let cacheService: jasmine.SpyObj<CacheService>;
  let loggerService: jasmine.SpyObj<LoggerService>;

  beforeEach(() => {
    const cacheSpy = jasmine.createSpyObj('CacheService', ['get', 'set', 'delete', 'clear']);
    const loggerSpy = jasmine.createSpyObj('LoggerService', ['info', 'warn', 'error', 'debug']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        WeatherService,
        { provide: CacheService, useValue: cacheSpy },
        { provide: LoggerService, useValue: loggerSpy }
      ]
    });

    service = TestBed.inject(WeatherService);
    httpMock = TestBed.inject(HttpTestingController);
    cacheService = TestBed.inject(CacheService) as jasmine.SpyObj<CacheService>;
    loggerService = TestBed.inject(LoggerService) as jasmine.SpyObj<LoggerService>;
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should validate empty city name', (done) => {
    service.getCurrentWeather('').subscribe({
      error: (error) => {
        expect(error.message).toContain('requerido');
        done();
      }
    });
  });

  it('should return cached data if available', (done) => {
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

    cacheService.get.and.returnValue(mockWeather);

    service.getCurrentWeather('Madrid').subscribe(weather => {
      expect(weather).toEqual(mockWeather);
      expect(cacheService.get).toHaveBeenCalled();
      done();
    });
  });
});

