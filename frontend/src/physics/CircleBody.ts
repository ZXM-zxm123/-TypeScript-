import { Vector2 } from './Vector2';
import { RigidBody, RigidBodyOptions } from './RigidBody';

export class CircleBody extends RigidBody {
  radius: number;

  constructor(
    position: Vector2 = Vector2.zero(),
    radius: number = 10,
    options: RigidBodyOptions = {}
  ) {
    super(position, options);
    this.radius = radius;
    
    const area = Math.PI * radius * radius;
    this.mass = this.isStatic ? Number.POSITIVE_INFINITY : area * this.density;
    this.invMass = this.isStatic ? 0 : 1 / this.mass;
  }

  getBoundingRadius(): number {
    return this.radius;
  }

  getType(): string {
    return 'circle';
  }
}
