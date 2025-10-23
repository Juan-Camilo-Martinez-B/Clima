import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

/**
 * Componente de página "Acerca de"
 * Implementa OnPush para mejor rendimiento
 */
@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AboutComponent {
  readonly technologies = [
    {
      name: 'Angular 19',
      description: 'Framework frontend con signals y standalone components',
      icon: '🅰️'
    },
    {
      name: 'TypeScript',
      description: 'Tipado estático y programación orientada a objetos',
      icon: '📘'
    },
    {
      name: 'RxJS',
      description: 'Programación reactiva con observables',
      icon: '🔄'
    },
    {
      name: 'SCSS',
      description: 'Estilos modernos y responsive',
      icon: '🎨'
    }
  ] as const;

  readonly patterns = [
    'Singleton - Servicios globales únicos',
    'Repository - Abstracción de acceso a datos',
    'Strategy - Diferentes estrategias de temas',
    'Observer - Comunicación reactiva con RxJS',
    'Adapter - Transformación de DTOs',
    'Cache-Aside - Caché con invalidación',
    'Dependency Injection - Inyección de dependencias',
    'Factory - Creación de objetos complejos'
  ] as const;

  readonly structures = [
    'Map - Para búsquedas O(1) en mapeos de temas',
    'Set - Para colecciones únicas sin duplicados',
    'Array - Para listas ordenadas con métodos funcionales',
    'Observable - Streams reactivos de datos'
  ] as const;
}

