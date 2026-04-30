import { Vector2 } from '../physics';

export interface LineSegment {
  start: { x: number; y: number };
  end: { x: number; y: number };
  thickness: number;
}

export interface LevelData {
  id: string;
  name: string;
  width: number;
  height: number;
  start: { x: number; y: number };
  end: { x: number; y: number };
  terrain: LineSegment[];
}

export const defaultLevels: LevelData[] = [
  {
    id: 'level-1',
    name: '第 1 关 - 入门',
    width: 800,
    height: 500,
    start: { x: 100, y: 100 },
    end: { x: 700, y: 400 },
    terrain: [
      {
        start: { x: 0, y: 350 },
        end: { x: 300, y: 350 },
        thickness: 10
      },
      {
        start: { x: 400, y: 450 },
        end: { x: 800, y: 450 },
        thickness: 10
      }
    ]
  },
  {
    id: 'level-2',
    name: '第 2 关 - 坡道',
    width: 800,
    height: 500,
    start: { x: 100, y: 80 },
    end: { x: 700, y: 420 },
    terrain: [
      {
        start: { x: 50, y: 150 },
        end: { x: 300, y: 250 },
        thickness: 10
      },
      {
        start: { x: 400, y: 350 },
        end: { x: 750, y: 450 },
        thickness: 10
      },
      {
        start: { x: 350, y: 400 },
        end: { x: 350, y: 500 },
        thickness: 10
      }
    ]
  },
  {
    id: 'level-3',
    name: '第 3 关 - 悬崖',
    width: 800,
    height: 500,
    start: { x: 100, y: 100 },
    end: { x: 700, y: 100 },
    terrain: [
      {
        start: { x: 0, y: 200 },
        end: { x: 250, y: 200 },
        thickness: 10
      },
      {
        start: { x: 550, y: 200 },
        end: { x: 800, y: 200 },
        thickness: 10
      },
      {
        start: { x: 250, y: 200 },
        end: { x: 250, y: 500 },
        thickness: 10
      }
    ]
  }
];

export class Level {
  id: string;
  name: string;
  width: number;
  height: number;
  start: Vector2;
  end: Vector2;
  terrain: LineSegment[];

  constructor(data: LevelData) {
    this.id = data.id;
    this.name = data.name;
    this.width = data.width;
    this.height = data.height;
    this.start = new Vector2(data.start.x, data.start.y);
    this.end = new Vector2(data.end.x, data.end.y);
    this.terrain = data.terrain;
  }

  toJSON(): LevelData {
    return {
      id: this.id,
      name: this.name,
      width: this.width,
      height: this.height,
      start: { x: this.start.x, y: this.start.y },
      end: { x: this.end.x, y: this.end.y },
      terrain: this.terrain
    };
  }

  static fromJSON(data: LevelData): Level {
    return new Level(data);
  }
}
