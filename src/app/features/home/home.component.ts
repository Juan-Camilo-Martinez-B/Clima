import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

/**
 * Componente de página principal
 * Implementa OnPush para mejor rendimiento
 * Componente presentacional sin lógica de negocio
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeComponent {
  readonly features = [
    {
      icon: '🌡️',
      title: 'Temperatura exacta',
      description: 'Datos precisos en °C o °F'
    },
    {
      icon: '💧',
      title: 'Humedad y viento',
      description: 'Información detallada'
    },
    {
      icon: '🌎',
      title: '+200,000 ciudades',
      description: 'Cobertura global'
    },
    {
      icon: '🔮',
      title: 'Pronóstico extendido',
      description: 'Previsión de próximas horas'
    }
  ] as const;
}

