import { Vector2 } from './Vector2';
import { RigidBody, RigidBodyOptions } from './RigidBody';

export class LineBody extends RigidBody {
  start: Vector2;
  end: Vector2;
  thickness: number;

  constructor(
    start: Vector2,
    end: Vector2,
    thickness: number = 5,
    options: RigidBodyOptions = {}
  ) {
    const center = start.add(end).div(2);
    super(center, { ...options, isStatic: true });
    
    this.start = start.clone();
    this.end = end.clone();
    this.thickness = thickness;
  }

  get direction(): Vector2 {
    return this.end.sub(this.start).normalize();
  }

  get length(): number {
    return this.start.distance(this.end);
  }

  getBoundingRadius(): number {
    return this.length / 2;
  }

  getType(): string {
    return 'line';
  }

  getClosestPoint(point: Vector2): Vector2 {
    const v = this.end.sub(this.start);
    const w = point.sub(this.start);
    
    const c1 = w.dot(v);
    if (c1 <= 0) return this.start.clone();
    
    const c2 = v.dot(v);
    if (c2 <= c1) return this.end.clone();
    
    const b = c1 / c2;
    return this.start.add(v.mul(b));
  }
}
