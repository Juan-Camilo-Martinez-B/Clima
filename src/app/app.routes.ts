import { Routes } from '@angular/router';

/**
 * Configuración de rutas con Lazy Loading
 * Cada componente se carga solo cuando es necesario
 * Mejora el rendimiento inicial de la aplicación
 */
export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    loadComponent: () =>
      import('./features/home/home.component').then(m => m.HomeComponent),
    title: 'ClimaGlobal - Inicio'
  },
  {
    path: 'weather',
    loadComponent: () =>
      import('./features/city-weather/city-weather.component').then(m => m.WeatherComponent),
    title: 'ClimaGlobal - Consultar Clima'
  },
  {
    path: 'simulator',
    loadComponent: () =>
      import('./features/climate-simulator/climate-simulator.component').then(m => m.SimulatorComponent),
    title: 'ClimaGlobal - Simulador'
  },
  {
    path: 'about',
    loadComponent: () =>
      import('./features/about/about.component').then(m => m.AboutComponent),
    title: 'ClimaGlobal - Acerca de'
  },
  {
    path: '**',
    redirectTo: 'home'
  }
];
