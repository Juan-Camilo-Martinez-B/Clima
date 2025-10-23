import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { LoggerService } from '../services/logger.service';

/**
 * Interceptor para manejo global de errores HTTP
 * Implementa el patrón Interceptor/Middleware
 * Usa HttpInterceptorFn (estilo funcional moderno de Angular)
 */
export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const logger = inject(LoggerService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Log detallado del error
      logger.error('HTTP Error occurred', {
        url: req.url,
        status: error.status,
        message: error.message,
        error: error.error
      });

      // Propaga el error para que el servicio lo maneje
      return throwError(() => error);
    })
  );
};

