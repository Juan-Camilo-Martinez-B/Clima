import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe para formatear fechas del pronóstico del tiempo
 * Formatos: 'short' | 'time' | 'date' | 'full'
 * Uso: {{ forecastDate | weatherDate:'short' }}
 */
@Pipe({
  name: 'weatherDate',
  standalone: true
})
export class WeatherDatePipe implements PipeTransform {
  transform(value: Date | string | null | undefined, format: 'short' | 'time' | 'date' | 'full' = 'short'): string {
    if (!value) {
      return '--';
    }

    const date = typeof value === 'string' ? new Date(value) : value;

    if (isNaN(date.getTime())) {
      return 'Fecha inválida';
    }

    const options = this.getFormatOptions(format);
    return date.toLocaleString('es-ES', options);
  }

  private getFormatOptions(format: string): Intl.DateTimeFormatOptions {
    switch (format) {
      case 'time':
        return {
          hour: '2-digit',
          minute: '2-digit'
        };
      case 'date':
        return {
          day: '2-digit',
          month: 'short'
        };
      case 'full':
        return {
          weekday: 'long',
          day: '2-digit',
          month: 'long',
          hour: '2-digit',
          minute: '2-digit'
        };
      case 'short':
      default:
        return {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit'
        };
    }
  }
}

