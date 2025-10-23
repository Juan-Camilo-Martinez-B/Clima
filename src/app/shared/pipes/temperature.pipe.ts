import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe para formatear temperaturas
 * Permite conversión entre Celsius y Fahrenheit
 * Uso: {{ temperature | temperature:'F' }}
 */
@Pipe({
  name: 'temperature',
  standalone: true
})
export class TemperaturePipe implements PipeTransform {
  transform(value: number | null | undefined, unit: 'C' | 'F' = 'C', decimals: number = 0): string {
    if (value === null || value === undefined || isNaN(value)) {
      return '--°';
    }

    let temp = value;

    // Conversión a Fahrenheit si es necesario
    if (unit === 'F') {
      temp = (value * 9/5) + 32;
    }

    // Redondeo según decimales especificados
    const rounded = decimals === 0 
      ? Math.round(temp) 
      : parseFloat(temp.toFixed(decimals));

    return `${rounded}°${unit}`;
  }
}

