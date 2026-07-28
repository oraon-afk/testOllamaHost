import { Component, ElementRef, HostListener, NgZone, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  flickerSpeed: number;
}

@Component({
  selector: 'app-particles',
  standalone: true,
  template: '<canvas #particleCanvas></canvas>',
  styles: [`
    canvas {
      display: block;
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: -1;
      pointer-events: none;
      background: radial-gradient(circle at center, #0e0e1a 0%, #050508 100%);
    }
  `]
})
export class ParticlesComponent implements AfterViewInit, OnDestroy {
  @ViewChild('particleCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private ctx!: CanvasRenderingContext2D;
  private animationFrameId!: number;
  private particles: Particle[] = [];
  private readonly particleCount = 70;
  
  // Custom neon palette colors mapping to dark/anomicity vibe
  private colors = [
    'rgba(0, 229, 255, ',  // Neon Cyan
    'rgba(0, 119, 255, ',  // Deep Cyber Blue
    'rgba(122, 43, 255, ', // Synthwave Purple
    'rgba(180, 40, 255, '  // Glowing Violet
  ];

  constructor(private ngZone: NgZone) {}

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.resizeCanvas();
    this.initParticles();
    
    // Execute particle loop outside Angular Zone to ensure 60FPS animation with zero change-detection checks
    this.ngZone.runOutsideAngular(() => {
      this.animate();
    });
  }

  ngOnDestroy(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    this.resizeCanvas();
  }

  private resizeCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  private initParticles(): void {
    const canvas = this.canvasRef.nativeElement;
    this.particles = [];
    
    for (let i = 0; i < this.particleCount; i++) {
      const radius = Math.random() * 2 + 1; // 1px to 3px particles
      this.particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4, // Drift velocity x
        vy: (Math.random() - 0.5) * 0.4, // Drift velocity y
        radius,
        color: this.colors[Math.floor(Math.random() * this.colors.length)],
        alpha: Math.random(),
        flickerSpeed: 0.003 + Math.random() * 0.008
      });
    }
  }

  private animate(): void {
    this.draw();
    this.animationFrameId = requestAnimationFrame(() => this.animate());
  }

  private draw(): void {
    const canvas = this.canvasRef.nativeElement;
    const ctx = this.ctx;
    
    // Clear last frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background subtle dark glow mapping
    const len = this.particles.length;
    for (let i = 0; i < len; i++) {
      const p = this.particles[i];
      
      // Slow float
      p.x += p.vx;
      p.y += p.vy;
      
      // Edge collisions
      if (p.x < 0 || p.x > canvas.width) p.vx = -p.vx;
      if (p.y < 0 || p.y > canvas.height) p.vy = -p.vy;
      
      // Flicker transparency
      p.alpha += p.flickerSpeed;
      if (p.alpha > 0.95 || p.alpha < 0.15) {
        p.flickerSpeed = -p.flickerSpeed;
      }
      
      const alphaVal = Math.max(0.15, Math.min(0.95, p.alpha));
      
      // Draw glowing particle node
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color + alphaVal + ')';
      ctx.shadowBlur = 8;
      ctx.shadowColor = p.color + '0.8)';
      ctx.fill();
      
      // Disable shadow blur for performance when drawing lines
      ctx.shadowBlur = 0;
      
      // Draw grid-connecting lines with neighbors
      for (let j = i + 1; j < len; j++) {
        const p2 = this.particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 130) {
          const lineAlpha = (1 - dist / 130) * 0.07 * Math.min(p.alpha, p2.alpha);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(0, 229, 255, ${lineAlpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }
}
