import { Vector2, World, CircleBody, LineBody } from '../physics';
import { Renderer } from './Renderer';
import { Level, defaultLevels, LevelData } from './Level';

export type GameState = 'idle' | 'drawing' | 'playing' | 'won' | 'lost';

export interface DrawnLine {
  start: Vector2;
  end: Vector2;
  thickness: number;
}

export class Game {
  canvas: HTMLCanvasElement;
  renderer: Renderer;
  world: World;
  
  level: Level;
  currentLevelIndex: number;
  levels: LevelData[];
  
  egg: CircleBody | null = null;
  chicken: CircleBody | null = null;
  
  playerLines: DrawnLine[] = [];
  drawingPath: Vector2[] = [];
  
  state: GameState = 'idle';
  
  lastTime: number = 0;
  animationId: number = 0;
  
  onWin?: () => void;
  onLose?: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new Renderer(canvas);
    this.world = new World();
    this.levels = [...defaultLevels];
    this.currentLevelIndex = 0;
    this.level = new Level(this.levels[this.currentLevelIndex]);
    
    this.setupInputHandlers();
    this.initLevel();
    this.render();
  }

  private setupInputHandlers(): void {
    this.canvas.addEventListener('mousedown', this.handleMouseDown.bind(this));
    this.canvas.addEventListener('mousemove', this.handleMouseMove.bind(this));
    this.canvas.addEventListener('mouseup', this.handleMouseUp.bind(this));
    this.canvas.addEventListener('mouseleave', this.handleMouseUp.bind(this));
    
    this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
    this.canvas.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
    this.canvas.addEventListener('touchend', this.handleTouchEnd.bind(this));
  }

  private getCanvasPosition(e: MouseEvent | Touch): Vector2 {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    return new Vector2(
      (e.clientX - rect.left) * scaleX,
      (e.clientY - rect.top) * scaleY
    );
  }

  private handleMouseDown(e: MouseEvent): void {
    if (this.state === 'playing') return;
    
    this.state = 'drawing';
    const pos = this.getCanvasPosition(e);
    this.drawingPath = [pos];
    this.render();
  }

  private handleMouseMove(e: MouseEvent): void {
    if (this.state !== 'drawing') return;
    
    const pos = this.getCanvasPosition(e);
    const lastPos = this.drawingPath[this.drawingPath.length - 1];
    
    if (pos.distanceSquared(lastPos) > 25) {
      this.drawingPath.push(pos);
      this.render();
    }
  }

  private handleMouseUp(): void {
    if (this.state !== 'drawing') return;
    
    this.finishDrawing();
    this.state = 'idle';
  }

  private handleTouchStart(e: TouchEvent): void {
    e.preventDefault();
    if (this.state === 'playing') return;
    
    const touch = e.touches[0];
    this.state = 'drawing';
    const pos = this.getCanvasPosition(touch);
    this.drawingPath = [pos];
    this.render();
  }

  private handleTouchMove(e: TouchEvent): void {
    e.preventDefault();
    if (this.state !== 'drawing') return;
    
    const touch = e.touches[0];
    const pos = this.getCanvasPosition(touch);
    const lastPos = this.drawingPath[this.drawingPath.length - 1];
    
    if (pos.distanceSquared(lastPos) > 25) {
      this.drawingPath.push(pos);
      this.render();
    }
  }

  private handleTouchEnd(): void {
    if (this.state !== 'drawing') return;
    
    this.finishDrawing();
    this.state = 'idle';
  }

  private finishDrawing(): void {
    if (this.drawingPath.length < 2) {
      this.drawingPath = [];
      return;
    }
    
    for (let i = 0; i < this.drawingPath.length - 1; i++) {
      const start = this.drawingPath[i];
      const end = this.drawingPath[i + 1];
      this.playerLines.push({
        start,
        end,
        thickness: 5
      });
    }
    
    this.drawingPath = [];
    this.render();
  }

  private initLevel(): void {
    this.world.clear();
    this.playerLines = [];
    this.drawingPath = [];
    this.state = 'idle';
    
    for (const terrain of this.level.terrain) {
      const line = new LineBody(
        new Vector2(terrain.start.x, terrain.start.y),
        new Vector2(terrain.end.x, terrain.end.y),
        terrain.thickness
      );
      this.world.addBody(line);
    }
    
    this.egg = new CircleBody(this.level.start.clone(), 15, {
      restitution: 0.2,
      friction: 0.7
    });
    this.world.addBody(this.egg);
    
    this.chicken = new CircleBody(this.level.end.clone(), 20, {
      isStatic: true,
      restitution: 0.0
    });
    this.world.addBody(this.chicken);
  }

  start(): void {
    if (this.state === 'playing') return;
    
    this.state = 'playing';
    this.addPlayerLinesToWorld();
    this.lastTime = performance.now();
    this.gameLoop();
  }

  private addPlayerLinesToWorld(): void {
    for (const line of this.playerLines) {
      const lineBody = new LineBody(line.start, line.end, line.thickness);
      this.world.addBody(lineBody);
    }
  }

  private gameLoop(): void {
    this.animationId = requestAnimationFrame(() => this.gameLoop());
    
    const currentTime = performance.now();
    const dt = Math.min((currentTime - this.lastTime) / 1000, 0.02);
    this.lastTime = currentTime;
    
    this.world.step(dt);
    
    this.checkWinCondition();
    this.checkLoseCondition();
    
    this.render();
  }

  private checkWinCondition(): void {
    if (!this.egg || !this.chicken) return;
    
    const distance = this.egg.position.distance(this.chicken.position);
    if (distance <= this.egg.radius + this.chicken.radius) {
      this.win();
    }
  }

  private checkLoseCondition(): void {
    if (!this.egg) return;
    
    const pos = this.egg.position;
    const r = this.egg.radius;
    
    if (pos.x < -r || pos.x > this.level.width + r ||
        pos.y < -r || pos.y > this.level.height + r) {
      this.lose();
    }
  }

  private win(): void {
    cancelAnimationFrame(this.animationId);
    this.state = 'won';
    
    this.saveProgress();
    
    if (this.onWin) {
      this.onWin();
    }
  }

  private lose(): void {
    cancelAnimationFrame(this.animationId);
    this.state = 'lost';
    
    if (this.onLose) {
      this.onLose();
    }
  }

  reset(): void {
    cancelAnimationFrame(this.animationId);
    this.initLevel();
    this.render();
  }

  clearLines(): void {
    if (this.state === 'playing') return;
    
    this.playerLines = [];
    this.render();
  }

  nextLevel(): void {
    this.currentLevelIndex++;
    if (this.currentLevelIndex >= this.levels.length) {
      this.currentLevelIndex = 0;
    }
    this.level = new Level(this.levels[this.currentLevelIndex]);
    this.reset();
  }

  getCurrentLevelNumber(): number {
    return this.currentLevelIndex + 1;
  }

  private saveProgress(): void {
    try {
      const progress = JSON.parse(localStorage.getItem('eggGameProgress') || '{"completedLevels": []}');
      if (!progress.completedLevels.includes(this.level.id)) {
        progress.completedLevels.push(this.level.id);
        localStorage.setItem('eggGameProgress', JSON.stringify(progress));
      }
    } catch (e) {
      console.warn('无法保存进度到 LocalStorage:', e);
    }
  }

  getCompletedLevels(): string[] {
    try {
      const progress = JSON.parse(localStorage.getItem('eggGameProgress') || '{"completedLevels": []}');
      return progress.completedLevels || [];
    } catch (e) {
      return [];
    }
  }

  addCustomLevel(levelData: LevelData): void {
    this.levels.push(levelData);
  }

  render(): void {
    this.renderer.clear();
    this.renderer.drawLevel(this.level);
    
    this.renderer.drawPlayerLines(this.playerLines);
    
    if (this.drawingPath.length > 0) {
      this.renderer.drawDrawingPath(this.drawingPath);
    }
    
    if (this.chicken) {
      this.renderer.drawChicken(this.chicken);
    }
    
    if (this.egg) {
      this.renderer.drawEgg(this.egg);
    }
  }
}
