import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

/**
 * Servicio de logging centralizado
 * Implementa el patrón Singleton (providedIn: 'root')
 * Implementa el patrón Facade para console.log
 */
@Injectable({
  providedIn: 'root'
})
export class LoggerService {
  private readonly enabled = environment.logging.enabled;
  private readonly level = environment.logging.level;

  private readonly logLevels: Record<string, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3
  };

  debug(message: string, ...args: any[]): void {
    this.log('debug', message, args);
  }

  info(message: string, ...args: any[]): void {
    this.log('info', message, args);
  }

  warn(message: string, ...args: any[]): void {
    this.log('warn', message, args);
  }

  error(message: string, error?: any): void {
    this.log('error', message, [error]);
  }

  private log(level: string, message: string, args: any[]): void {
    if (!this.enabled) return;
    
    const currentLevel = this.logLevels[level];
    const configuredLevel = this.logLevels[this.level];

    if (currentLevel < configuredLevel) return;

    const timestamp = new Date().toISOString();
    const prefix = `[${timestamp}] [${level.toUpperCase()}]`;

    switch (level) {
      case 'debug':
        console.log(`${prefix} 🔍`, message, ...args);
        break;
      case 'info':
        console.info(`${prefix} ℹ️`, message, ...args);
        break;
      case 'warn':
        console.warn(`${prefix} ⚠️`, message, ...args);
        break;
      case 'error':
        console.error(`${prefix} ❌`, message, ...args);
        break;
    }
  }
}

