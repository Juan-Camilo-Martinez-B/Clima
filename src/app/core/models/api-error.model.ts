/**
 * Modelos para manejo de errores
 * Implementa el patrón Error Object
 */

export enum ErrorType {
  NETWORK = 'NETWORK',
  API = 'API',
  VALIDATION = 'VALIDATION',
  NOT_FOUND = 'NOT_FOUND',
  UNAUTHORIZED = 'UNAUTHORIZED',
  RATE_LIMIT = 'RATE_LIMIT',
  UNKNOWN = 'UNKNOWN'
}

export interface ApiError {
  type: ErrorType;
  message: string;
  code?: number;
  details?: any;
  timestamp: Date;
}

export class WeatherApiError extends Error implements ApiError {
  public readonly type: ErrorType;
  public readonly code?: number;
  public readonly details?: any;
  public readonly timestamp: Date;

  constructor(
    type: ErrorType,
    message: string,
    code?: number,
    details?: any
  ) {
    super(message);
    this.name = 'WeatherApiError';
    this.type = type;
    this.code = code;
    this.details = details;
    this.timestamp = new Date();

    // Mantiene la pila de llamadas correcta
    Object.setPrototypeOf(this, WeatherApiError.prototype);
  }

  static fromHttpError(status: number, message?: string): WeatherApiError {
    let type: ErrorType;
    let errorMessage: string;

    switch (status) {
      case 404:
        type = ErrorType.NOT_FOUND;
        errorMessage = message || 'Ciudad no encontrada';
        break;
      case 401:
        type = ErrorType.UNAUTHORIZED;
        errorMessage = 'API key inválida o no proporcionada';
        break;
      case 429:
        type = ErrorType.RATE_LIMIT;
        errorMessage = 'Límite de peticiones excedido. Intenta más tarde.';
        break;
      case 0:
        type = ErrorType.NETWORK;
        errorMessage = 'Error de conexión. Verifica tu internet.';
        break;
      default:
        type = ErrorType.API;
        errorMessage = message || `Error del servidor (${status})`;
    }

    return new WeatherApiError(type, errorMessage, status);
  }
}

