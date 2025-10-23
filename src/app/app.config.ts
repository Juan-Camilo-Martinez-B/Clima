import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { httpErrorInterceptor } from './core/interceptors/http-error.interceptor';
import { httpLoggingInterceptor } from './core/interceptors/http-logging.interceptor';

/**
 * Configuración principal de la aplicación
 * Implementa el patrón Dependency Injection de Angular
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(
      withFetch(),
      withInterceptors([
        httpLoggingInterceptor,
        httpErrorInterceptor
      ])
    )
  ]
};