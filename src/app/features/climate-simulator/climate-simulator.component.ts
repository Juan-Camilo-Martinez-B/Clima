import {
  Component,
  OnDestroy,
  ChangeDetectionStrategy,
  signal,
  computed
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { WeatherThemeService } from '../../core/services/weather-theme.service';
import { LoggerService } from '../../core/services/logger.service';
import { WeatherTheme } from '../../core/models/weather.model';
import { WEATHER_THEMES } from '../../core/constants/weather.constants';
import { WeatherAnimationComponent } from '../../shared/components/weather-animation/weather-animation.component';

/**
 * Componente simulador de clima
 * Permite visualizar diferentes condiciones climáticas
 * Implementa OnPush Change Detection y Signals
 */
@Component({
  selector: 'app-simulator',
  standalone: true,
  imports: [CommonModule, FormsModule, WeatherAnimationComponent],
  templateUrl: './climate-simulator.component.html',
  styleUrls: ['./climate-simulator.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SimulatorComponent implements OnDestroy {
  readonly selectedWeather = signal<WeatherTheme>('sunny');
  readonly isSimulating = signal(false);
  readonly animationActive = signal(false); // Control de animaciones

  // Opciones de clima disponibles (readonly)
  readonly weatherOptions = WEATHER_THEMES;

  // Computed: tema actual aplicado
  readonly currentTheme = computed(() => this.selectedWeather());

  constructor(
    private router: Router,
    private themeService: WeatherThemeService,
    private logger: LoggerService
  ) {
    this.logger.info('SimulatorComponent initialized');
  }

  ngOnDestroy(): void {
    this.themeService.clearThemes();
    this.logger.info('SimulatorComponent destroyed, themes cleared');
  }

  /**
   * Aplica la simulación del clima seleccionado
   */
  applySimulation(): void {
    const theme = this.selectedWeather();
    
    if (!theme) {
      this.logger.warn('No weather theme selected');
      return;
    }

    this.logger.info(`Applying weather simulation: ${theme}`);
    this.themeService.applyTheme(theme);
    this.animationActive.set(true); // Activa las animaciones
    this.isSimulating.set(true);

    // Reset después de un delay para feedback visual
    setTimeout(() => {
      this.isSimulating.set(false);
    }, 1000);
  }

  /**
   * Limpia todos los efectos climáticos aplicados
   */
  clearEffects(): void {
    this.themeService.clearThemes();
    this.animationActive.set(false); // Desactiva animaciones
    this.logger.info('Weather effects cleared');
  }

  /**
   * Limpia la simulación y vuelve al inicio
   */
  goHome(): void {
    this.themeService.clearThemes();
    this.logger.info('Clearing simulation and navigating to home');
    this.router.navigate(['/home']);
  }

  /**
   * Obtiene el icono para el tema seleccionado
   */
  getThemeIcon(theme: WeatherTheme): string {
    const themeConfig = this.weatherOptions.find(opt => opt.theme === theme);
    return themeConfig?.icon || '🌤️';
  }

  /**
   * Obtiene la descripción del tema seleccionado
   */
  getThemeDescription(theme: WeatherTheme): string {
    const themeConfig = this.weatherOptions.find(opt => opt.theme === theme);
    return themeConfig?.description || 'Clima variado';
  }
}

