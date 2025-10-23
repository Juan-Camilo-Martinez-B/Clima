import { Injectable, Renderer2, RendererFactory2, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable } from 'rxjs';
import { WeatherCondition, WeatherTheme } from '../models/weather.model';
import { WEATHER_THEME_MAP, WEATHER_CSS_CLASSES } from '../constants/weather.constants';
import { LoggerService } from './logger.service';

/**
 * Estrategia para aplicar temas climáticos
 * Implementa el patrón Strategy
 */
interface ThemeStrategy {
  apply(element: HTMLElement): void;
  remove(element: HTMLElement): void;
}

/**
 * Estrategia concreta para temas CSS
 */
class CssThemeStrategy implements ThemeStrategy {
  constructor(
    private renderer: Renderer2,
    private theme: WeatherTheme,
    private logger: LoggerService
  ) {}

  apply(element: HTMLElement): void {
    // Primero limpiamos todas las clases climáticas
    WEATHER_CSS_CLASSES.forEach(cssClass => {
      if (element.classList.contains(cssClass)) {
        this.renderer.removeClass(element, cssClass);
      }
    });

    // Aplicamos la nueva clase
    this.renderer.addClass(element, this.theme);
    this.logger.debug(`Theme applied: ${this.theme}`);
  }

  remove(element: HTMLElement): void {
    this.renderer.removeClass(element, this.theme);
  }
}

/**
 * Servicio de gestión de temas climáticos
 * Implementa el patrón Singleton + Strategy + Observer (con BehaviorSubject)
 */
@Injectable({
  providedIn: 'root'
})
export class WeatherThemeService {
  private renderer: Renderer2;
  private currentTheme$ = new BehaviorSubject<WeatherTheme>('default-weather');
  private isBrowser: boolean;

  constructor(
    rendererFactory: RendererFactory2,
    @Inject(PLATFORM_ID) platformId: Object,
    private logger: LoggerService
  ) {
    this.renderer = rendererFactory.createRenderer(null, null);
    this.isBrowser = isPlatformBrowser(platformId);
  }

  /**
   * Observable del tema actual
   * Permite a los componentes suscribirse a cambios de tema
   */
  get currentTheme(): Observable<WeatherTheme> {
    return this.currentTheme$.asObservable();
  }

  /**
   * Obtiene el valor actual del tema (sincrónico)
   */
  get currentThemeValue(): WeatherTheme {
    return this.currentTheme$.value;
  }

  /**
   * Aplica un tema basado en la condición climática
   * Usa el patrón Strategy para aplicar el tema
   */
  applyWeatherTheme(condition: WeatherCondition, element?: HTMLElement): void {
    if (!this.isBrowser) {
      this.logger.warn('Theme service called on server side');
      return;
    }

    const theme = this.getThemeForCondition(condition);
    const targetElement = element || document.body;

    const strategy = new CssThemeStrategy(this.renderer, theme, this.logger);
    strategy.apply(targetElement);

    this.currentTheme$.next(theme);
  }

  /**
   * Aplica un tema directamente
   */
  applyTheme(theme: WeatherTheme, element?: HTMLElement): void {
    if (!this.isBrowser) return;

    const targetElement = element || document.body;
    const strategy = new CssThemeStrategy(this.renderer, theme, this.logger);
    strategy.apply(targetElement);

    this.currentTheme$.next(theme);
  }

  /**
   * Limpia todos los temas aplicados
   */
  clearThemes(element?: HTMLElement): void {
    if (!this.isBrowser) return;

    const targetElement = element || document.body;

    WEATHER_CSS_CLASSES.forEach(cssClass => {
      if (targetElement.classList.contains(cssClass)) {
        this.renderer.removeClass(targetElement, cssClass);
      }
    });

    this.currentTheme$.next('default-weather');
    this.logger.debug('All themes cleared');
  }

  /**
   * Mapea una condición climática a un tema visual
   * Usa Map para búsqueda O(1)
   */
  private getThemeForCondition(condition: WeatherCondition): WeatherTheme {
    return WEATHER_THEME_MAP.get(condition) || 'default-weather';
  }

  /**
   * Cleanup cuando el servicio se destruye
   */
  ngOnDestroy(): void {
    this.currentTheme$.complete();
  }
}

