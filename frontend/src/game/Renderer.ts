import { Vector2, CircleBody, LineBody, RigidBody } from '../physics';
import { Level } from './Level';

export class Renderer {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('无法获取 Canvas 2D 上下文');
    }
    this.ctx = ctx;
  }

  clear(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.fillStyle = '#f0f0f0';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawLevel(level: Level): void {
    const ctx = this.ctx;

    for (const terrain of level.terrain) {
      this.drawLine(
        new Vector2(terrain.start.x, terrain.start.y),
        new Vector2(terrain.end.x, terrain.end.y),
        terrain.thickness,
        '#333'
      );
    }

    ctx.beginPath();
    ctx.arc(level.start.x, level.start.y, 25, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(100, 100, 255, 0.2)';
    ctx.fill();
    ctx.strokeStyle = '#6666ff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#6666ff';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('起点', level.start.x, level.start.y - 35);
  }

  drawEgg(circle: CircleBody): void {
    const ctx = this.ctx;
    
    ctx.beginPath();
    ctx.arc(circle.position.x, circle.position.y, circle.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = '#ffcc00';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(circle.position.x - circle.radius * 0.3, circle.position.y - circle.radius * 0.3, circle.radius * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.fill();
  }

  drawChicken(circle: CircleBody): void {
    const ctx = this.ctx;
    
    ctx.beginPath();
    ctx.arc(circle.position.x, circle.position.y, circle.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#ffcc00';
    ctx.fill();
    ctx.strokeStyle = '#ff9900';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(circle.position.x - circle.radius * 0.3, circle.position.y - circle.radius * 0.2, circle.radius * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = '#000';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(circle.position.x + circle.radius * 0.3, circle.position.y - circle.radius * 0.2, circle.radius * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = '#000';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(circle.position.x, circle.position.y);
    ctx.lineTo(circle.position.x - circle.radius * 0.2, circle.position.y + circle.radius * 0.2);
    ctx.lineTo(circle.position.x + circle.radius * 0.2, circle.position.y + circle.radius * 0.2);
    ctx.closePath();
    ctx.fillStyle = '#ff6600';
    ctx.fill();
  }

  drawLine(start: Vector2, end: Vector2, thickness: number, color: string): void {
    const ctx = this.ctx;
    
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  drawPlayerLines(lines: { start: Vector2; end: Vector2; thickness: number }[]): void {
    for (const line of lines) {
      this.drawLine(line.start, line.end, line.thickness, '#4a90d9');
    }
  }

  drawDrawingPath(points: Vector2[]): void {
    if (points.length < 2) return;
    
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    
    ctx.strokeStyle = 'rgba(74, 144, 217, 0.6)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}
