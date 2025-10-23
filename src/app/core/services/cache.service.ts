import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { LoggerService } from './logger.service';

/**
 * Entrada de caché con timestamp
 */
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

/**
 * Servicio de caché en memoria
 * Implementa el patrón Singleton
 * Usa Map como estructura de datos (O(1) para get/set)
 */
@Injectable({
  providedIn: 'root'
})
export class CacheService {
  private readonly cache = new Map<string, CacheEntry<any>>();
  private readonly enabled = environment.cache.enabled;
  private readonly defaultTtl = environment.cache.ttl;

  constructor(private logger: LoggerService) {}

  /**
   * Guarda un valor en caché con TTL opcional
   * Complejidad: O(1)
   */
  set<T>(key: string, data: T, ttl: number = this.defaultTtl): void {
    if (!this.enabled) return;

    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      ttl
    };

    this.cache.set(key, entry);
    this.logger.debug(`Cache SET: ${key}`, { ttl });
  }

  /**
   * Obtiene un valor del caché si no ha expirado
   * Complejidad: O(1)
   */
  get<T>(key: string): T | null {
    if (!this.enabled) return null;

    const entry = this.cache.get(key) as CacheEntry<T> | undefined;

    if (!entry) {
      this.logger.debug(`Cache MISS: ${key}`);
      return null;
    }

    const age = Date.now() - entry.timestamp;

    if (age > entry.ttl) {
      this.logger.debug(`Cache EXPIRED: ${key}`, { age, ttl: entry.ttl });
      this.cache.delete(key);
      return null;
    }

    this.logger.debug(`Cache HIT: ${key}`, { age });
    return entry.data;
  }

  /**
   * Verifica si una clave existe y es válida
   * Complejidad: O(1)
   */
  has(key: string): boolean {
    return this.get(key) !== null;
  }

  /**
   * Elimina una entrada específica
   * Complejidad: O(1)
   */
  delete(key: string): boolean {
    const result = this.cache.delete(key);
    if (result) {
      this.logger.debug(`Cache DELETE: ${key}`);
    }
    return result;
  }

  /**
   * Limpia todas las entradas del caché
   * Complejidad: O(1)
   */
  clear(): void {
    const size = this.cache.size;
    this.cache.clear();
    this.logger.info(`Cache CLEARED: ${size} entries removed`);
  }

  /**
   * Obtiene el tamaño actual del caché
   */
  size(): number {
    return this.cache.size;
  }

  /**
   * Limpia entradas expiradas (garbage collection)
   * Complejidad: O(n) donde n es el número de entradas
   */
  cleanup(): void {
    const now = Date.now();
    let removed = 0;

    for (const [key, entry] of this.cache.entries()) {
      const age = now - entry.timestamp;
      if (age > entry.ttl) {
        this.cache.delete(key);
        removed++;
      }
    }

    if (removed > 0) {
      this.logger.info(`Cache CLEANUP: ${removed} expired entries removed`);
    }
  }
}

