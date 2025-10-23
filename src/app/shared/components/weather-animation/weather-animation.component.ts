import { Component, Input, OnInit, OnChanges, ChangeDetectionStrategy, PLATFORM_ID, Inject, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

/**
 * Interface para propiedades de partículas
 */
interface Particle {
  x: number;
  y: number;
  opacity: number;
  duration: number;
  delay: number;
  scale: number;
  size?: number;
  sway?: number;
}

/**
 * Componente de animaciones climáticas avanzadas
 * Genera partículas SVG dinámicas para efectos realistas
 */
@Component({
  selector: 'app-weather-animation',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './weather-animation.component.html',
  styleUrls: ['./weather-animation.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WeatherAnimationComponent implements OnInit, OnChanges {
  @Input() type: 'rain' | 'storm' | 'snow' | 'none' = 'none';
  @Input() active: boolean = true; // Control de activación
  
  particles = signal<Particle[]>([]);
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (this.isBrowser && this.active) {
      this.generateParticles();
    }
  }

  ngOnChanges(): void {
    if (this.isBrowser && this.active) {
      this.generateParticles();
    } else if (!this.active) {
      this.particles.set([]);
    }
  }

  private generateParticles(): void {
    let count = 0;
    
    switch (this.type) {
      case 'rain':
        count = 200;
        break;
      case 'storm':
        count = 350;
        break;
      case 'snow':
        count = 150;
        break;
      default:
        this.particles.set([]);
        return;
    }

    const newParticles: Particle[] = [];
    
    for (let i = 0; i < count; i++) {
      if (this.type === 'snow') {
        newParticles.push({
          x: Math.floor(Math.random() * 100),
          y: Math.floor(Math.random() * 100),
          opacity: Math.random() * 0.6 + 0.4,
          duration: Math.random() * 3 + 8,
          delay: Math.random() * 5,
          scale: 1,
          size: Math.random() * 6 + 3,
          sway: (Math.random() * 60) - 30
        });
      } else {
        newParticles.push({
          x: Math.floor(Math.random() * 100),
          y: Math.floor(Math.random() * 100),
          opacity: Math.random() * 0.5 + 0.3,
          duration: this.type === 'storm' ? (Math.random() + 0.5) * 0.6 : Math.random() + 0.5,
          delay: (Math.random() * 2) - 1,
          scale: Math.random() * 0.8 + 0.4
        });
      }
    }
    
    this.particles.set(newParticles);
  }

  getParticleStyle(particle: Particle): any {
    return {
      '--x': particle.x,
      '--y': particle.y,
      '--o': particle.opacity,
      '--a': particle.duration,
      '--d': particle.delay,
      '--s': particle.scale,
      '--sway': particle.sway || 0
    };
  }
}

