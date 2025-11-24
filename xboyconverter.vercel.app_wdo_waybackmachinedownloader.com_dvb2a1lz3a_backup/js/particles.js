// Custom Particle System - Similar to C# Form3
class Particle {
  constructor(x, y, radius, color) {
    this.position = { x: x, y: y };
    const angle = Math.random() * 2 * Math.PI;
    const speed = 1 + Math.random() * 2;
    this.velocity = {
      x: Math.cos(angle) * speed,
      y: Math.sin(angle) * speed
    };
    this.radius = radius;
    this.color = color;
  }

  update(canvasWidth, canvasHeight) {
    // Update position
    this.position.x += this.velocity.x * 0.5;
    this.position.y += this.velocity.y * 0.5;

    // Bounce off walls
    if (this.position.x < 0 || this.position.x > canvasWidth) {
      this.velocity.x = -this.velocity.x;
    }
    if (this.position.y < 0 || this.position.y > canvasHeight) {
      this.velocity.y = -this.velocity.y;
    }

    // Keep particles in bounds
    this.position.x = Math.max(0, Math.min(canvasWidth, this.position.x));
    this.position.y = Math.max(0, Math.min(canvasHeight, this.position.y));
  }
}

class ParticleSystem {
  constructor(canvasId, particleColor = { r: 255, g: 23, b: 68 }) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.particleColor = particleColor;
    this.numParticles = 150;

    this.resizeCanvas();
    this.initParticles();

    window.addEventListener('resize', () => this.resizeCanvas());
    this.animate();
  }

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  initParticles() {
    this.particles = [];
    for (let i = 0; i < this.numParticles; i++) {
      const particle = new Particle(
        Math.random() * this.canvas.width,
        Math.random() * this.canvas.height,
        2 + Math.random() * 3, // Radius 2-5
        this.particleColor
      );
      this.particles.push(particle);
    }
  }

  update() {
    this.particles.forEach(particle => {
      particle.update(this.canvas.width, this.canvas.height);
    });
  }

  draw() {
    // Clear canvas with transparency for smooth animation
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw connecting lines first
    this.ctx.strokeStyle = `rgb(${this.particleColor.r}, ${this.particleColor.g}, ${this.particleColor.b})`;
    this.ctx.lineWidth = 1;

    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const dx = this.particles[i].position.x - this.particles[j].position.x;
        const dy = this.particles[i].position.y - this.particles[j].position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 50) {
          const alpha = (1 - (distance / 50)) * 255;
          this.ctx.strokeStyle = `rgba(${this.particleColor.r}, ${this.particleColor.g}, ${this.particleColor.b}, ${alpha / 255})`;
          this.ctx.beginPath();
          this.ctx.moveTo(this.particles[i].position.x, this.particles[i].position.y);
          this.ctx.lineTo(this.particles[j].position.x, this.particles[j].position.y);
          this.ctx.stroke();
        }
      }
    }

    // Draw particles
    this.particles.forEach(particle => {
      // Calculate transparency based on Y position
      const transparency = (1 - (particle.position.y / this.canvas.height)) * 255;
      const alpha = Math.max(0, Math.min(255, transparency)) / 255;

      // Draw particle with reduced radius
      const reducedRadius = particle.radius / 2;
      this.ctx.fillStyle = `rgba(${this.particleColor.r}, ${this.particleColor.g}, ${this.particleColor.b}, ${alpha})`;
      this.ctx.beginPath();
      this.ctx.arc(
        particle.position.x,
        particle.position.y,
        reducedRadius,
        0,
        Math.PI * 2
      );
      this.ctx.fill();
    });
  }

  animate() {
    this.update();
    this.draw();
    requestAnimationFrame(() => this.animate());
  }
}

// Initialize particle system when page loads
let particleSystem;
window.addEventListener('DOMContentLoaded', () => {
  const particleColor = { r: 255, g: 23, b: 68 }; // Red color #ff1744
  particleSystem = new ParticleSystem('particlesCanvas', particleColor);
});

