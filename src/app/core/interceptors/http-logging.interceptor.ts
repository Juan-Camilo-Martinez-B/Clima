import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap, finalize } from 'rxjs';
import { LoggerService } from '../services/logger.service';

/**
 * Interceptor para logging de peticiones HTTP
 * Implementa el patrón Interceptor/Middleware
 */
export const httpLoggingInterceptor: HttpInterceptorFn = (req, next) => {
  const logger = inject(LoggerService);
  const startTime = Date.now();

  logger.debug(`HTTP Request: ${req.method} ${req.url}`);

  return next(req).pipe(
    tap({
      next: (event) => {
        // Solo logea las respuestas exitosas
        if (event.type === 4) { // HttpEventType.Response
          const elapsed = Date.now() - startTime;
          logger.debug(`HTTP Response: ${req.method} ${req.url}`, {
            status: 'success',
            elapsed: `${elapsed}ms`
          });
        }
      },
      error: (error) => {
        const elapsed = Date.now() - startTime;
        logger.warn(`HTTP Response: ${req.method} ${req.url}`, {
          status: 'error',
          elapsed: `${elapsed}ms`,
          error
        });
      }
    }),
    finalize(() => {
      const elapsed = Date.now() - startTime;
      logger.debug(`HTTP Request completed in ${elapsed}ms`);
    })
  );
};

